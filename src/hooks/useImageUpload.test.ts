import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useImageUpload } from './useImageUpload';
import { ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { EditorView } from '@codemirror/view';

// Mock Tauri invoke and convertFileSrc
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(),
  convertFileSrc: vi.fn((path) => `asset://${path}`),
}));

// Mock UUID
vi.mock('uuid', () => ({
  v4: () => 'test-uuid',
}));

describe('useImageUpload', () => {
  let mockEditorView: any;
  let mockEditorRef: React.RefObject<ReactCodeMirrorRef>;

  beforeEach(() => {
    mockEditorView = {
      state: {
        selection: {
          main: { to: 10 },
        },
      },
      dispatch: vi.fn(),
      posAtCoords: vi.fn(() => 10),
    };

    mockEditorRef = {
      current: {
        view: mockEditorView as unknown as EditorView,
      } as any,
    };
  });

  it('should initialize correctly', () => {
    const { result } = renderHook(() => useImageUpload(mockEditorRef));

    expect(result.current.isUploading).toBe(false);
    expect(result.current.fileInputRef.current).toBeNull();
    expect(typeof result.current.handleFileChange).toBe('function');
    expect(typeof result.current.openFileSelector).toBe('function');
  });

  it('should trigger file input click when openFileSelector is called', () => {
    const { result } = renderHook(() => useImageUpload(mockEditorRef));
    
    // Create a mock input element
    const input = document.createElement('input');
    input.click = vi.fn();
    
    // Manually assign to ref for testing (since we can't mount component here easily)
    // @ts-ignore
    result.current.fileInputRef.current = input;

    act(() => {
      result.current.openFileSelector();
    });

    expect(input.click).toHaveBeenCalled();
  });

  it('should handle file change event and dispatch upload effects', async () => {
    const { result } = renderHook(() => useImageUpload(mockEditorRef));
    
    const file = new File(['test'], 'test.png', { type: 'image/png' });
    const event = {
      target: {
        files: [file],
      },
    } as unknown as React.ChangeEvent<HTMLInputElement>;

    await act(async () => {
      result.current.handleFileChange(event);
    });

    // Check if dispatch was called for the "Uploading..." widget
    expect(mockEditorView.dispatch).toHaveBeenCalled();
    // Since handleLocalImageSave logic might run async, we might see the first dispatch
    const calls = mockEditorView.dispatch.mock.calls;
    expect(calls.length).toBeGreaterThan(0);
    
    // Verify first call (showing widget)
    // It should contain an effect with the ID
    const firstCallArg = calls[0][0];
    expect(firstCallArg.effects).toBeDefined();
  });
});
