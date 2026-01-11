import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MarkdownPreview } from './MarkdownPreview';

describe('MarkdownPreview', () => {
  it('should render basic markdown content', () => {
    const content = '# Hello World\nThis is a test paragraph.';
    render(<MarkdownPreview content={content} />);
    
    // Check if H1 is rendered
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hello World');
    // Check if paragraph is rendered
    expect(screen.getByText('This is a test paragraph.')).toBeInTheDocument();
  });

  it('should render spacer for 3 or more newlines', () => {
    // 3 newlines should result in one spacer paragraph
    const content = 'First line\n\n\nSecond line';
    const { container } = render(<MarkdownPreview content={content} />);
    
    // We look for the <p> tag with the specific spacer class we added
    const spacer = container.querySelector('.spacer-line');
    expect(spacer).toBeInTheDocument();
  });

  it('should render multiple spacers for more newlines', () => {
    // 4 newlines -> \n\n (1st break) + 2 extra lines -> expecting 2 spacers? 
    // Let's verify the logic: 
    // \n\n\n  -> match len 3 -> extra 1 -> 1 spacer
    // \n\n\n\n -> match len 4 -> extra 2 -> 2 spacers
    
    const content = 'First line\n\n\n\nSecond line';
    const { container } = render(<MarkdownPreview content={content} />);
    
    const spacers = container.querySelectorAll('.spacer-line');
    expect(spacers).toHaveLength(2);
  });

  it('should render checkboxes correctly (GFM)', () => {
    const content = '- [ ] Task 1\n- [x] Task 2';
    render(<MarkdownPreview content={content} />);
    
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0]).not.toBeChecked();
    expect(checkboxes[1]).toBeChecked();
  });
});
