import { useState, useCallback, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { open } from "@tauri-apps/plugin-shell";
import { save, open as openDialog } from "@tauri-apps/plugin-dialog";
import { writeTextFile, readTextFile } from "@tauri-apps/plugin-fs";

import { Editor, type EditorViewMode, type EditorRef } from "@/components/editor/Editor";
import { Button } from "@/components/ui/button";
import { isTauri } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  Terminal,
  SquarePen, 
  Columns2, 
  Eye, 
  Github,
  FolderOpen,
  Save,
  Check,
  ChevronLeft,
  ChevronRight,
  Zap,
  ArrowLeftRight,
  Slash,
  Image as ImageIcon,
  Workflow,
  ListTodo
} from "lucide-react";

// --- Constants ---
const INITIAL_CONTENT = "# ⚡️ Welcome to tauri-note-app-boilerplate\n\n" +
  "**Tauri v2** and **React 19** powered next-generation markdown editor starter kit.\n" +
  "This document is an interactive demo showcasing all the features of the editor.\n\n" +
  "---\n\n" +
  "## 🚀 Quick Start\n\n" +
  "1. **Edit**: Click anywhere to start typing.\n" +
  "2. **Commands**: Type `/` at the beginning of a line to open the menu.\n" +
  "3. **Save**: Press **Ctrl+S** or click the **Save** button at the top.\n\n" +
  "## ✨ Features\n\n" +
  "### 1. Typography\n" +
  "Supports markdown syntax for styling.\n" +
  "- **Bold**\n" +
  "- *Italic*\n" +
  "- ~~Strikethrough~~\n\n" +
  "### 2. Task List\n" +
  "Click the checkbox to toggle status.\n" +
  "- [x] Tauri v2 Setup\n" +
  "- [x] React 19 Compiler Optimization\n\n" +
  "### 3. Code Highlighting\n" +
  "Automatically detects language and applies highlighting.\n\n" +
  "```rust\n" +
  "// Rust (Backend)\n" +
  "#[tauri::command]\n" +
  "fn greet(name: &str) -> String {\n" +
  "    format!(\"Hello, {}! You've been greeted from Rust!\", name)\n" +
  "}\n" +
  "```\n\n" +
  "```tsx\n" +
  "// TypeScript (Frontend)\n" +
  "const Editor = () => {\n" +
  "  return <div className=\"markdown-editor\">Hello World</div>;\n" +
  "};\n" +
  "```\n\n" +
  "### 4. Blockquotes\n" +
  "> \"Simplicity is the ultimate sophistication.\"\n" +
  "> — Leonardo da Vinci\n\n" +
  "### 5. Tables\n\n" +
  "You can create tables from the `/` menu.\n\n" +
  "| Feature         | Status       | Description                           |\n" +
  "| :-------------- | :------------ | :------------------------------------ |\n" +
  "| **File System** | ✅ Ready      | Full local file read/write support    |\n" +
  "| **Image Upload**| ✅ Ready      | Drag & drop image optimization & saving|\n" +
  "| **Scroll Sync** | ✅ Ready      | Precise editor-preview scroll sync    |\n\n" +
  "---\n\n" +
  "## 📸 Image Support\n" +
  "Drag & drop images into the editor or use the `/image` command.\n" +
  "Images are automatically optimized and saved to the local app data folder.\n";

// --- Sub-components ---
function GuideItem({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex gap-3 group">
      <div className="h-8 w-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 group-hover:border-slate-300 transition-colors shadow-sm">
        <div className="[&_svg]:w-4 [&_svg]:h-4">{icon}</div>
      </div>
      <div>
        <h4 className="text-sm font-bold text-slate-800 mb-1">{title}</h4>
        <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

// --- Main Application ---
function App() {
  const [viewMode, setViewMode] = useState<EditorViewMode>('split');
  const [filePath, setFilePath] = useState<string | null>(null);
  const [isLargeScreen, setIsLargeScreen] = useState(window.innerWidth >= 1330);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 1330);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [isDirty, setIsDirty] = useState(false);
  const editorRef = useRef<EditorRef>(null);
  const [fileContent, setFileContent] = useState<string>(INITIAL_CONTENT);

  // Custom Dialog State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogConfig, setDialogConfig] = useState({ title: "", description: "", okLabel: "Confirm", cancelLabel: "Cancel", isAlert: false });
  const dialogResolveRef = useRef<((value: boolean) => void) | null>(null);

  const showConfirm = useCallback((title: string, description: string, okLabel = "Confirm", cancelLabel = "Cancel") => {
    return new Promise<boolean>((resolve) => {
      dialogResolveRef.current = resolve;
      setDialogConfig({ title, description, okLabel, cancelLabel, isAlert: false });
      setDialogOpen(true);
    });
  }, []);

  const showAlert = useCallback((title: string, description: string) => {
    return new Promise<void>((resolve) => {
      dialogResolveRef.current = () => resolve();
      setDialogConfig({ title, description, okLabel: "OK", cancelLabel: "", isAlert: true });
      setDialogOpen(true);
    });
  }, []);

  const handleDialogClose = (result: boolean) => {
    setDialogOpen(false);
    dialogResolveRef.current?.(result);
    dialogResolveRef.current = null;
  };

  // Tauri: Window Close Handler
  useEffect(() => {
    if (!isTauri()) return;
    const unlisten = listen('request-close', async () => {
      const shouldQuit = await showConfirm('Confirm Exit', 'Do you want to exit the app?\nClick Cancel to minimize to tray.', 'Exit', 'Minimize to Tray');
      if (shouldQuit) {
        if (isDirty) {
          const reallyQuit = await showConfirm('Unsaved Changes', 'You have unsaved changes. Are you sure you want to exit?', 'Exit', 'Cancel');
          if (reallyQuit) await invoke('quit_app');
        } else {
          await invoke('quit_app');
        }
      } else {
        await invoke('hide_window');
      }
    });
    return () => { unlisten.then(f => f()); };
  }, [isDirty, showConfirm]);

  // UI: Responsive Sidebar
  useEffect(() => {
    const handleResize = () => {
      const large = window.innerWidth >= 1330;
      setIsLargeScreen(large);
      setIsSidebarOpen(large);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleOpenFile = async () => {
    if (!isTauri()) return showAlert("Desktop Only", "File operations are only available in the desktop app.");
    try {
      const selected = await openDialog({ multiple: false, filters: [{ name: 'Markdown', extensions: ['md', 'markdown'] }] });
      if (selected && typeof selected === 'string') {
        const content = await readTextFile(selected);
        setFilePath(selected);
        setFileContent(content);
        setIsDirty(false);
      }
    } catch (err) { showAlert("Error", String(err)); }
  };

  const handleSaveFile = async () => {
    if (!isTauri()) return showAlert("Desktop Only", "Saving is only available in the desktop app.");
    if (saveStatus === 'saving') return;
    if (saveStatus === 'saved') {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 1500);
      return;
    }
    setSaveStatus('saving');
    try {
      if (!editorRef.current) throw new Error("Editor not connected");
      const currentContent = editorRef.current.getContent();
      let path = filePath;
      if (!path) {
        path = await save({ filters: [{ name: 'Markdown', extensions: ['md'] }] });
        if (path) setFilePath(path);
      }
      if (path) {
        await writeTextFile(path, currentContent);
        setIsDirty(false);
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 1500);
      } else { setSaveStatus('idle'); }
    } catch (err) { showAlert("Save Failed", String(err)); setSaveStatus('idle'); }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-white text-slate-900 antialiased font-sans overflow-hidden">
      {/* Header */}
      <header className="px-4 py-3 border-b flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            {isSidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
          <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white shadow-md">
            <Terminal className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight leading-none">{filePath ? filePath.split(/[\/]/).pop() : 'Untitled'}</span>
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-widest mt-1">{filePath || 'Unsaved Draft'}{isDirty && ' •'}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 mr-4 border-r pr-4 border-slate-200">
             <Button variant="ghost" size="sm" onClick={handleOpenFile} className="text-slate-600 hover:text-slate-900 h-8">
              <FolderOpen className="h-4 w-4 mr-2" /> Open
            </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={handleSaveFile} 
                          disabled={saveStatus === 'saving'} 
                          className={`h-8 min-w-20 transition-all ${saveStatus === 'saved' ? 'text-emerald-600 bg-emerald-50' : 'text-slate-600 hover:text-slate-900'}`}
                        >
              {saveStatus === 'saved' ? <><Check className="h-3.5 w-3.5 mr-1.5" />Saved</> : saveStatus === 'saving' ? <><div className="h-3.5 w-3.5 mr-1.5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600" />Saving</> : <><Save className="h-3.5 w-3.5 mr-1.5" />Save</>}</Button>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {(['editor', 'split', 'preview'] as const).map((mode) => (
              <Button key={mode} variant="ghost" size="icon" className={`h-7 w-7 rounded-md transition-all ${viewMode === mode ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`} onClick={() => setViewMode(mode)}>
                {mode === 'editor' ? <SquarePen className="h-4 w-4" /> : mode === 'split' ? <Columns2 className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            ))}
          </div>
          
          <div className="w-px h-4 bg-slate-200 mx-1"></div>
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900" onClick={() => open('https://github.com/qetqet910/tauri-note-app-boilerplate')}><Github className="h-5 w-5" /></Button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative">
        {/* Sidebar */}
        <div className={`bg-slate-50/50 border-r transition-all duration-300 overflow-hidden flex flex-col z-40 ${isSidebarOpen ? `w-72 opacity-100 ${isLargeScreen ? 'static' : 'absolute inset-y-0 left-0 shadow-xl'}` : 'w-0 opacity-0 border-none'}`}>
          <div className="flex-1 overflow-y-auto min-w-[18rem] p-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2"><Zap className="h-3 w-3 text-amber-500" /> Core Features</h2>
            <div className="space-y-4 mb-8">
              <GuideItem icon={<ListTodo className="text-emerald-500" />} title="Interactive Tasks" desc="Click checkboxes in the editor to instantly toggle markdown tasks." />
              <GuideItem icon={<ImageIcon className="text-purple-500" />} title="Smart Images" desc="Drag & drop images to auto-optimize and save them locally via Rust." />
              <GuideItem icon={<ArrowLeftRight className="text-blue-500" />} title="Scroll Sync" desc="Editor and preview scroll together with precision alignment." />
              <GuideItem icon={<Slash className="text-rose-500" />} title="Slash Commands" desc="Type / to quickly insert tables, mermaid charts, and more." />
              <GuideItem icon={<Workflow className="text-cyan-500" />} title="Mermaid Support" desc="Visualize complex diagrams directly using markdown code blocks." />
            </div>
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 relative h-full w-full">
           <Editor ref={editorRef} key={filePath || 'new'} initialContent={fileContent} onSave={handleSaveFile} onChange={(_val) => { setSaveStatus('idle'); setIsDirty(true); }} viewMode={viewMode} />
        </div>
      </main>

      {/* Global Dialog */}
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogConfig.title}</AlertDialogTitle>
            <AlertDialogDescription className="whitespace-pre-line">{dialogConfig.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {!dialogConfig.isAlert && <AlertDialogCancel onClick={() => handleDialogClose(false)}>{dialogConfig.cancelLabel}</AlertDialogCancel>}
            <AlertDialogAction onClick={() => handleDialogClose(true)}>{dialogConfig.okLabel}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default App;