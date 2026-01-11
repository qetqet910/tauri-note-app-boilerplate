import { PrismAsyncLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeBlockProps {
  language: string;
  value: string;
  className?: string;
}

export default function CodeBlock({ language, value, className }: CodeBlockProps) {
  return (
    <SyntaxHighlighter
      style={oneDark}
      language={language}
      PreTag="div"
      className={`rounded-md !bg-[#282c34] !p-4 !my-4 shadow-sm border border-slate-800 text-sm ${className || ''}`}
      showLineNumbers={true}
      wrapLines={true}
    >
      {value}
    </SyntaxHighlighter>
  );
}
