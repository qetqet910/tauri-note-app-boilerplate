import { describe, it, expect } from 'vitest';
import { cn } from './utils';

describe('utils', () => {
  describe('cn', () => {
    it('should merge class names correctly', () => {
      expect(cn('class1', 'class2')).toBe('class1 class2');
    });

    it('should handle conditional classes', () => {
      expect(cn('class1', true && 'class2', false && 'class3')).toBe('class1 class2');
    });

    it('should merge tailwind classes properly (override)', () => {
      // p-4 should overwrite p-2
      expect(cn('p-2', 'p-4')).toBe('p-4');
      // text-red-500 should overwrite text-blue-500
      expect(cn('text-blue-500', 'text-red-500')).toBe('text-red-500');
    });

    it('should handle arrays and objects', () => {
      expect(cn(['class1', 'class2'])).toBe('class1 class2');
      expect(cn({ class1: true, class2: false })).toBe('class1');
    });
  });
});
