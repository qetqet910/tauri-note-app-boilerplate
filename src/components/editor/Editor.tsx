import {
  useRef,
  useState,
  useMemo,
  useEffect,
  useCallback,
  forwardRef,
  useImperativeHandle,
  useDeferredValue,
} from 'react';
import CodeMirror, { ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { EditorView } from '@codemirror/view';
import { keymap } from '@codemirror/view';
import {
  history,
  historyKeymap,
  defaultKeymap,
  redo,
  deleteLine,
} from '@codemirror/commands';
import { indentOnInput, bracketMatching } from '@codemirror/language';
import { autocompletion, closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';

import { codeMirrorTheme } from '@/components/editor/EditorTheme';
import { checkboxPlugin } from '@/components/editor/CheckboxPlugin';
import { createSlashCommandCompletion } from '@/components/editor/SlashCommand';
import { MarkdownPreview } from '@/components/editor/MarkdownPreview';
import { useImageUpload } from '@/hooks/useImageUpload';
import { useScrollSync } from '@/hooks/useScrollSync';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { EditorToolbar } from '@/components/editor/toolbar/EditorToolbar';

export interface EditorRef {
  save: () => void;
  getContent: () => string;
}

export type EditorViewMode = 'editor' | 'preview' | 'split';

interface EditorProps {
  initialContent?: string;
  onSave?: (content: string) => void;
  onChange?: (content: string) => void;
  readOnly?: boolean;
  viewMode?: EditorViewMode;
}

const customKeymap = [
  { key: 'Ctrl-d', run: deleteLine },
  { key: 'Ctrl-Shift-z', run: redo },
];

export const Editor = forwardRef<EditorRef, EditorProps>(
  ({ initialContent = '', onSave, onChange, readOnly = false, viewMode = 'split' }, ref) => {
    const [content, setContent] = useState(initialContent);
    
    // Sync content when initialContent changes (e.g. file open)
    useEffect(() => {
      setContent(initialContent);
    }, [initialContent]);

    const deferredContent = useDeferredValue(content);
    
    const editorRef = useRef<ReactCodeMirrorRef>(null);
    const previewRef = useRef<HTMLDivElement>(null);

    const { handleFileChange, imageUploadExtension, fileInputRef, openFileSelector } = useImageUpload(editorRef);
    const { handleEditorScroll, handlePreviewScroll } = useScrollSync(editorRef as React.RefObject<ReactCodeMirrorRef>, previewRef as React.RefObject<HTMLDivElement>);

    const saveCommand = useCallback(() => {
      onSave?.(content);
      return true;
    }, [content, onSave]);

    const dynamicKeymap = useMemo(() => keymap.of([
      { key: 'Mod-s', run: () => { saveCommand(); return true; } },
      ...customKeymap,
      ...defaultKeymap,
      ...historyKeymap,
      ...closeBracketsKeymap,
    ]), [saveCommand]);

    const slashCommandExtension = useMemo(() => 
      autocompletion({ override: [createSlashCommandCompletion(openFileSelector)] }), 
    [openFileSelector]);

    useImperativeHandle(ref, () => ({
      save: () => onSave?.(content),
      getContent: () => content,
    }), [content, onSave]);

    const renderEditor = () => (
      <div className="h-full w-full flex flex-col relative">
        {!readOnly && (
           <EditorToolbar editorRef={editorRef as React.RefObject<ReactCodeMirrorRef>} onImageClick={openFileSelector} />
        )}
        <div className="flex-1 min-h-0 relative">
            <CodeMirror
            ref={editorRef}
            value={content}
            height="100%"
            editable={!readOnly}
            basicSetup={{
                lineNumbers: false,
                foldGutter: false,
                highlightActiveLine: false,
                drawSelection: true,
                dropCursor: true,
                allowMultipleSelections: false,
                indentOnInput: true,
            }}
            extensions={[
                // Support all languages. They are lazy-loaded by CodeMirror (dynamic imports)
                // so this does not affect the initial bundle size.
                markdown({ base: markdownLanguage, codeLanguages: languages }),
                history(),
                indentOnInput(),
                bracketMatching(),
                closeBrackets(),
                dynamicKeymap,
                imageUploadExtension,
                checkboxPlugin,
                slashCommandExtension,
                EditorView.lineWrapping,
                EditorView.theme({
                '&': { height: '100%', fontSize: '16px' },
                '.cm-content': { 
                    padding: '20px 60px 40px', // Adjusted padding for toolbar
                    maxWidth: '850px', 
                    margin: '0 auto',
                    fontFamily: "'Inter', sans-serif",
                    color: '#374151'
                },
                '.cm-scroller': { fontFamily: "'Inter', sans-serif", lineHeight: '1.6' },
                '.cm-cursor': { borderLeftColor: '#000' },
                '.cm-activeLine': { backgroundColor: 'transparent' },
                }),
            ]}
            onUpdate={(viewUpdate) => {
                if (viewUpdate.viewportChanged) {
                handleEditorScroll(viewUpdate.view);
                }
            }}
            onChange={(_val) => {
                setContent(_val);
                onChange?.(_val);
            }}
            className="w-full h-full text-lg"
            theme={codeMirrorTheme}
            placeholder="Type '/' for commands..."
            />
        </div>
      </div>
    );

    const renderPreview = () => (
      <div 
        ref={previewRef}
        className="h-full w-full overflow-y-auto p-8 bg-background/50"
        onScroll={handlePreviewScroll}
      >
        <div className="max-w-200 mx-auto prose dark:prose-invert">
           <MarkdownPreview content={deferredContent} />
        </div>
      </div>
    );

    return (
      <div className="flex h-full w-full bg-background overflow-hidden">
        {viewMode === 'split' ? (
          <ResizablePanelGroup direction="horizontal">
            <ResizablePanel defaultSize={50} minSize={20}>
              {renderEditor()}
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={50} minSize={20}>
              {renderPreview()}
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : viewMode === 'editor' ? (
          renderEditor()
        ) : (
          renderPreview()
        )}

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
      </div>
    );
  },
);

Editor.displayName = 'Editor';
