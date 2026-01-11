import React, { memo, lazy, Suspense } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';

// Lazy load the heavy SyntaxHighlighter component
const CodeBlock = lazy(() => import('@/components/editor/CodeBlock'));
const MermaidBlock = lazy(() => import('@/components/editor/MermaidBlock'));

interface MarkdownPreviewProps {
  content: string;
}

const preprocessContent = (content: string) => {
  // Replace 3 or more newlines with:
  // \n\n (standard paragraph break) + (\u00A0\n\n for each extra line)
  // We use \u00A0 (NBSP) as a marker for empty lines.
  return content.replace(/\n{3,}/g, (match) => {
    const extraLines = match.length - 2;
    return '\n\n' + '\u00A0\n\n'.repeat(extraLines);
  });
};

export const MarkdownPreview: React.FC<MarkdownPreviewProps> = memo(({ content }) => {
  const processedContent = preprocessContent(content);

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkBreaks]}
      components={{
        p: ({ children, ...props }) => {
          // Check if the paragraph contains only the spacer marker (NBSP)
          const isSpacer = 
            typeof children === 'string' && 
            children === '\u00A0';

          if (isSpacer) {
            // Render a compact empty line (spacer)
            // Reduced height to h-[10px] for a more subtle blank line
            return <p className="h-2.5 m-0 select-none spacer-line" {...props}>{'\u00A0'}</p>;
          }

          // Regular paragraphs: 
          // - leading-relaxed (1.625) -> leading-normal (1.5) for tighter single line breaks
          // - mb-4 -> mb-6 for wider paragraph gaps to distinguish from single lines
          return <p className="mb-6 leading-normal last:mb-0" {...props}>{children}</p>;
        },
        // 1. Override 'pre' to prevent double wrapping. 
        // We render a simple Fragment because CodeBlock (inside 'code') will provide the container.
        pre: ({ children }) => <>{children}</>,

        // 2. Customize 'code' to use the lazy-loaded CodeBlock
        code({ node, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '');
          const codeContent = String(children).replace(/\n$/, '');
          const language = match ? match[1] : '';

          if (language === 'mermaid') {
            return (
              <Suspense fallback={
                <div className="rounded-md bg-muted p-4 my-4 font-mono text-sm animate-pulse h-32 flex items-center justify-center text-muted-foreground">
                  Loading diagram...
                </div>
              }>
                <MermaidBlock chart={codeContent} />
              </Suspense>
            );
          }
          
          return match ? (
            <Suspense fallback={
              // A lightweight fallback that looks similar while loading
              <div className="rounded-md bg-muted p-4 my-4 font-mono text-sm animate-pulse">
                Loading code...
              </div>
            }>
              <CodeBlock 
                language={language} 
                value={codeContent} 
                {...props} 
              />
            </Suspense>
          ) : (
            <code className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-1.5 py-0.5 rounded text-sm font-mono font-medium" {...props}>
              {children}
            </code>
          );
        },
        
        img: ({ src, alt, ...props }) => {
           if (!src || typeof src !== 'string' || src.trim() === '') return null;
           return (
             <img
               src={src}
               alt={alt || ''}
               className="rounded-lg border border-border shadow-sm max-w-full h-auto my-4"
               {...props}
             />
           );
        },
        input: ({ type, checked, ...props }) => {
          if (type === 'checkbox') {
            const checkIcon = encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
            );
            return (
              <input
                type="checkbox"
                checked={checked}
                readOnly
                className="appearance-none h-4 w-4 border-2 border-muted-foreground/30 rounded-lg bg-transparent checked:bg-green-600 checked:border-green-600 transition-all mr-2 align-middle relative disabled:opacity-100 disabled:cursor-default"
                disabled
                style={
                  checked
                    ? {
                        backgroundImage: `url("data:image/svg+xml,${checkIcon}")`,
                        backgroundSize: '100% 100%',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                      }
                    : undefined
                }
                {...props}
              />
            );
          }
          return <input type={type} {...props} />;
        },
      }}
    >
      {processedContent}
    </ReactMarkdown>
  );
});

MarkdownPreview.displayName = 'MarkdownPreview';
