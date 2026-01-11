import { describe, it, expect, vi } from 'vitest';
import { createSlashCommandCompletion } from '@/components/editor/SlashCommand';
import { CompletionContext } from '@codemirror/autocomplete';

describe('Slash Commands', () => {
  it('should return command list when typing "/"', () => {
    const mockOnImageUpload = vi.fn();
    const commandExtension = createSlashCommandCompletion(mockOnImageUpload);
    
    // Mock the CodeMirror CompletionContext
    const mockContext = {
      matchBefore: (regex: RegExp) => {
        // Simulate match for "/"
        if (regex.source.includes('/')) {
            return { from: 0, to: 1, text: '/' };
        }
        return null;
      },
      explicit: true,
    } as unknown as CompletionContext;

    const result = commandExtension(mockContext);
    
    expect(result).not.toBeNull();
    if (result) {
        expect(Array.isArray(result.options)).toBe(true);
        // Verify key commands exist
        const labels = result.options.map(o => o.label);
        expect(labels).toContain('/flowchart');
        expect(labels).toContain('/todo');
        expect(labels).toContain('/image');
    }
  });

  it('should return null if no slash match', () => {
    const mockOnImageUpload = vi.fn();
    const commandExtension = createSlashCommandCompletion(mockOnImageUpload);
    
    const mockContext = {
      matchBefore: () => null,
      explicit: false,
    } as unknown as CompletionContext;

    const result = commandExtension(mockContext);
    expect(result).toBeNull();
  });
});
