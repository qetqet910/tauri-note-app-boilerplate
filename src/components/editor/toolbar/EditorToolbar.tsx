import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Bold, 
  Italic, 
  Strikethrough, 
  Link, 
  Heading1, 
  Heading2, 
  Heading3, 
  Heading4, 
  Image as ImageIcon, 
  ListTodo,
  TextQuote,
  Code2,
  Minus
} from 'lucide-react';
import { ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { Separator } from '@/components/ui/separator';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';
import {
  executeCommand,
  toggleHeading,
  toggleInlineFormat,
  insertCodeBlock,
  insertLink,
  insertChecklist,
  toggleQuote,
  insertDivider,
} from '@/components/editor/EditorCommands';

interface EditorToolbarProps {
  editorRef: React.RefObject<ReactCodeMirrorRef>;
  onImageClick: () => void;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({ editorRef, onImageClick }) => {
  const headingItems = [
    {
      id: 'h1',
      icon: <Heading1 className="h-4 w-4" />,
      action: () => executeCommand(editorRef, (v) => toggleHeading(v, 1)),
      title: 'Heading 1',
    },
    {
      id: 'h2',
      icon: <Heading2 className="h-4 w-4" />,
      action: () => executeCommand(editorRef, (v) => toggleHeading(v, 2)),
      title: 'Heading 2',
    },
    {
      id: 'h3',
      icon: <Heading3 className="h-4 w-4" />,
      action: () => executeCommand(editorRef, (v) => toggleHeading(v, 3)),
      title: 'Heading 3',
    },
    {
      id: 'h4',
      icon: <Heading4 className="h-4 w-4" />,
      action: () => executeCommand(editorRef, (v) => toggleHeading(v, 4)),
      title: 'Heading 4',
    },
  ];

  const styleItems = [
    {
      id: 'bold',
      icon: <Bold className="h-4 w-4" />,
      action: () =>
        executeCommand(editorRef, (v) => toggleInlineFormat(v, '**')),
      title: 'Bold',
    },
    {
      id: 'italic',
      icon: <Italic className="h-4 w-4" />,
      action: () =>
        executeCommand(editorRef, (v) => toggleInlineFormat(v, '_')),
      title: 'Italic',
    },
    {
      id: 'strikethrough',
      icon: <Strikethrough className="h-4 w-4" />,
      action: () =>
        executeCommand(editorRef, (v) => toggleInlineFormat(v, '~~')),
      title: 'Strikethrough',
    },
    {
      id: 'divider',
      icon: <Minus className="h-4 w-4" />,
      action: () => executeCommand(editorRef, insertDivider),
      title: 'Divider',
    },
  ];

  const otherItems = [
    {
      id: 'checklist',
      icon: <ListTodo className="h-4 w-4" />,
      action: () => executeCommand(editorRef, insertChecklist),
      title: 'Checklist',
    },
    {
      id: 'quote',
      icon: <TextQuote className="h-4 w-4" />,
      action: () => executeCommand(editorRef, toggleQuote),
      title: 'Quote',
    },
    {
      id: 'code',
      icon: <Code2 className="h-4 w-4" />,
      action: () => executeCommand(editorRef, insertCodeBlock),
      title: 'Code Block',
    },
    {
      id: 'link',
      icon: <Link className="h-4 w-4" />,
      action: () => executeCommand(editorRef, insertLink),
      title: 'Link',
    },
    {
      id: 'image',
      icon: <ImageIcon className="h-4 w-4" />,
      action: onImageClick,
      title: 'Image',
    },
  ];

  const renderButtonGroup = (items: typeof headingItems) => (
    <div className="flex gap-1">
      {items.map((item) => (
        <Button
          key={item.id}
          variant="ghost"
          size="icon"
          onMouseDown={(e) => e.preventDefault()}
          onClick={item.action}
          title={item.title}
          className="h-8 w-8 text-slate-500 hover:text-slate-900 hover:bg-slate-100"
        >
          {item.icon}
        </Button>
      ))}
    </div>
  );

  return (
    <div className="px-4 py-2 border-b bg-white/50 backdrop-blur-sm sticky top-0 z-40">
      <Carousel opts={{ align: 'start', dragFree: true }} className="w-full">
        <CarouselContent className="-ml-1 items-center flex w-full">
          <CarouselItem className="basis-auto pl-1">
            {renderButtonGroup(headingItems)}
          </CarouselItem>
          <CarouselItem className="basis-auto pl-1">
            <Separator orientation="vertical" className="h-6 mx-2 bg-slate-200" />
          </CarouselItem>
          <CarouselItem className="basis-auto pl-1">
            {renderButtonGroup(styleItems)}
          </CarouselItem>
          <CarouselItem className="basis-auto pl-1">
            <Separator orientation="vertical" className="h-6 mx-2 bg-slate-200" />
          </CarouselItem>
          <CarouselItem className="basis-auto pl-1">
            {renderButtonGroup(otherItems)}
          </CarouselItem>
        </CarouselContent>
      </Carousel>
    </div>
  );
};