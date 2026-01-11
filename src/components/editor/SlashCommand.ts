import {
  Completion,
  CompletionContext,
  CompletionResult,
} from '@codemirror/autocomplete';
import { EditorView } from '@codemirror/view';
import {
  insertChecklist,
  insertCodeBlock,
  insertTable,
  insertDivider,
  insertMermaidFlow,
  insertMermaidSequence,
  insertMermaidMindmap,
} from '@/components/editor/EditorCommands';

// Now takes onImageUpload callback to trigger file selector
const getSlashCommands = (onImageUpload: () => void): Completion[] => [
  {
    label: '/flowchart',
    displayLabel: '🔀 Flowchart',
    detail: 'Flowchart (Mermaid)',
    type: 'function',
    boost: 10,
    apply: (view: EditorView, _completion: Completion, from: number, to: number) => {
      view.dispatch({ changes: { from, to, insert: '' } });
      insertMermaidFlow(view);
    },
  },
  {
    label: '/sequence',
    displayLabel: '⏱️ Sequence',
    detail: 'Sequence (Mermaid)',
    type: 'function',
    boost: 9,
    apply: (view: EditorView, _completion: Completion, from: number, to: number) => {
      view.dispatch({ changes: { from, to, insert: '' } });
      insertMermaidSequence(view);
    },
  },
  {
    label: '/mindmap',
    displayLabel: '🧠 Mindmap',
    detail: 'Mindmap (Mermaid)',
    type: 'function',
    boost: 8,
    apply: (view: EditorView, _completion: Completion, from: number, to: number) => {
      view.dispatch({ changes: { from, to, insert: '' } });
      insertMermaidMindmap(view);
    },
  },
  {
    label: '/table',
    displayLabel: '📊 Table',
    detail: 'Insert Table',
    type: 'type',
    boost: 7,
    apply: (view: EditorView, _completion: Completion, from: number, to: number) => {
      view.dispatch({ changes: { from, to, insert: '' } });
      insertTable(view);
    },
  },
  {
    label: '/todo',
    displayLabel: '✅ Todo List',
    detail: 'Create Checkbox',
    type: 'variable',
    boost: 6,
    apply: (view: EditorView, _completion: Completion, from: number, to: number) => {
      view.dispatch({ changes: { from, to, insert: '' } });
      insertChecklist(view);
    },
  },
  {
    label: '/code',
    displayLabel: '💻 Code Block',
    detail: 'Programming Code',
    type: 'class',
    boost: 5,
    apply: (view: EditorView, _completion: Completion, from: number, to: number) => {
      view.dispatch({ changes: { from, to, insert: '' } });
      insertCodeBlock(view);
    },
  },
  {
    label: '/divider',
    displayLabel: '➖ Divider',
    detail: 'Insert Horizontal Rule',
    type: 'interface',
    boost: 4,
    apply: (view: EditorView, _completion: Completion, from: number, to: number) => {
      view.dispatch({ changes: { from, to, insert: '' } });
      insertDivider(view);
    },
  },
  {
    label: '/image',
    displayLabel: '🖼️ Image',
    detail: 'Upload Image',
    type: 'constant',
    boost: 3,
    apply: (view: EditorView, _completion: Completion, from: number, to: number) => {
      view.dispatch({ changes: { from, to, insert: '' } });
      onImageUpload(); 
    },
  },
];

export const createSlashCommandCompletion = (onImageUpload: () => void) => {
  return (context: CompletionContext): CompletionResult | null => {
    const word = context.matchBefore(/\/[\w]*/);
    if (!word) return null;
    if (word.from === word.to && !context.explicit) return null;

    return {
      from: word.from,
      options: getSlashCommands(onImageUpload),
    };
  };
};
