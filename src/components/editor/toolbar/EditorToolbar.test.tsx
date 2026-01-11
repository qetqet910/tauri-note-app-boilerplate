import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { EditorToolbar } from './EditorToolbar';
import { ReactCodeMirrorRef } from '@uiw/react-codemirror';

// Mock Lucide icons
vi.mock('lucide-react', () => ({
  Bold: () => <span data-testid="icon-bold">Bold</span>,
  Italic: () => <span data-testid="icon-italic">Italic</span>,
  Strikethrough: () => <span data-testid="icon-strikethrough">Strikethrough</span>,
  Heading1: () => <span data-testid="icon-h1">H1</span>,
  Heading2: () => <span data-testid="icon-h2">H2</span>,
  Heading3: () => <span data-testid="icon-h3">H3</span>,
  Heading4: () => <span data-testid="icon-h4">H4</span>,
  ListTodo: () => <span data-testid="icon-checklist">Check</span>,
  TextQuote: () => <span data-testid="icon-quote">Quote</span>,
  Code2: () => <span data-testid="icon-code">Code</span>,
  Link: () => <span data-testid="icon-link">Link</span>,
  Image: () => <span data-testid="icon-image">Image</span>,
  Minus: () => <span data-testid="icon-divider">Divider</span>,
}));

// Mock Carousel components
vi.mock('@/components/ui/carousel', () => ({
  Carousel: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  CarouselContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  CarouselItem: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('EditorToolbar', () => {
  it('should render all toolbar buttons', () => {
    const mockEditorRef = { current: null } as unknown as React.RefObject<ReactCodeMirrorRef>;
    const mockOnImageClick = vi.fn();

    render(<EditorToolbar editorRef={mockEditorRef} onImageClick={mockOnImageClick} />);

    expect(screen.getByTestId('icon-bold')).toBeInTheDocument();
    expect(screen.getByTestId('icon-italic')).toBeInTheDocument();
    expect(screen.getByTestId('icon-h1')).toBeInTheDocument();
    expect(screen.getByTestId('icon-image')).toBeInTheDocument();
  });

  it('should call onImageClick when image button is clicked', () => {
    const mockEditorRef = { current: null } as unknown as React.RefObject<ReactCodeMirrorRef>;
    const mockOnImageClick = vi.fn();

    render(<EditorToolbar editorRef={mockEditorRef} onImageClick={mockOnImageClick} />);

    const imageBtn = screen.getByTitle('Image');
    fireEvent.click(imageBtn);

    expect(mockOnImageClick).toHaveBeenCalledTimes(1);
  });
});
