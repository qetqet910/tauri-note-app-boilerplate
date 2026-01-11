import { describe, it, expect, beforeEach } from 'vitest';
import { EditorView } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { toggleHeading, toggleInlineFormat, insertChecklist } from './EditorCommands';

describe('EditorCommands', () => {
  let view: EditorView;

  beforeEach(() => {
    // Setup a basic EditorView instance for testing
    view = new EditorView({
      state: EditorState.create({
        doc: 'Hello World',
      }),
    });
  });

  it('should toggle heading level 1', () => {
    toggleHeading(view, 1);
    expect(view.state.doc.toString()).toBe('# Hello World');
    
    // Toggle again to remove
    toggleHeading(view, 1);
    expect(view.state.doc.toString()).toBe('Hello World');
  });

  it('should toggle inline format (bold)', () => {
    // Select "Hello"
    view.dispatch({ selection: { anchor: 0, head: 5 } });
    toggleInlineFormat(view, '**');
    expect(view.state.doc.toString()).toBe('**Hello** World');
  });

  it('should insert checklist', () => {
    insertChecklist(view);
    expect(view.state.doc.toString()).toBe('- [ ] Hello World');
    
    // Toggle to remove
    insertChecklist(view);
    expect(view.state.doc.toString()).toBe('Hello World');
  });
});
