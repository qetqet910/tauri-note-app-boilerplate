import { createTheme } from '@uiw/codemirror-themes';
import { tags as t } from '@lezer/highlight';

export const codeMirrorTheme = createTheme({
  theme: 'light',
  settings: {
    background: 'transparent',
    foreground: '#374151', // slate-700
    caret: '#000000',
    selection: '#bfdbfe', // blue-200
    selectionMatch: '#e2e8f0', // slate-200
    lineHighlight: 'transparent',
    gutterBackground: 'transparent',
    gutterForeground: '#94a3b8', // slate-400
    fontFamily: "'Inter', sans-serif",
  },
  styles: [
    // Headings (Visual Hierarchy)
    { tag: t.heading1, fontSize: '2.2em', fontWeight: '800', lineHeight: '1.2', color: '#111827' }, // slate-900
    { tag: t.heading2, fontSize: '1.8em', fontWeight: '700', lineHeight: '1.3', color: '#1f2937' }, // slate-800
    { tag: t.heading3, fontSize: '1.5em', fontWeight: '600', lineHeight: '1.4', color: '#374151' }, // slate-700
    
    // Inline Styles
    { tag: t.strong, color: '#111827', fontWeight: '700' },
    { tag: t.emphasis, color: '#374151', fontStyle: 'italic' },
    { tag: t.strikethrough, textDecoration: 'line-through', opacity: '0.6' },
    
    // Rich Elements
    { tag: t.quote, color: '#4b5563', borderLeft: '3px solid #e5e7eb', fontStyle: 'italic' },
    { tag: t.link, color: '#374151', textDecoration: 'underline' }, 
    { tag: t.url, color: '#9ca3af' }, // slate-400
    
    // Code Syntax - Neutralized
    { tag: t.keyword, color: '#374151' }, 
    { tag: t.string, color: '#374151' }, 
    { tag: t.comment, color: '#9ca3af', fontStyle: 'italic' }, // slate-400
    { tag: t.variableName, color: '#374151' },
    { tag: t.definition(t.variableName), color: '#374151' }, 
    { tag: t.className, color: '#374151' }, 
    
    // Lists
    { tag: t.list, color: '#374151', fontWeight: 'bold' }, 
  ],
});
