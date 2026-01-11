import React, { useEffect, useState } from 'react';

interface MermaidBlockProps {
  chart: string;
}

const MermaidBlock: React.FC<MermaidBlockProps> = ({ chart }) => {
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const renderChart = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Dynamically import mermaid to avoid module loading issues
        const mermaid = (await import('mermaid')).default;
        
        mermaid.initialize({
          startOnLoad: false,
          theme: 'neutral',
          securityLevel: 'loose',
          fontFamily: "'Inter', sans-serif",
        });

        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        const { svg: svgContent } = await mermaid.render(id, chart);
        
        if (isMounted) {
            setSvg(svgContent);
            setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Mermaid rendering failed:", err);
          setError("Invalid Mermaid syntax");
          setIsLoading(false);
        }
      }
    };

    renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart]);

  if (error) {
      return (
          <div className="p-4 my-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-md border border-red-200 dark:border-red-800 text-sm font-mono">
              {error}
              <pre className="mt-2 text-xs opacity-75 whitespace-pre-wrap">{chart}</pre>
          </div>
      )
  }

  if (isLoading) {
      return (
          <div className="flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-dashed border-slate-200 dark:border-slate-800 my-6">
              <div className="flex flex-col items-center gap-2 text-slate-400">
                  <div className="h-5 w-5 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin" />
                  <span className="text-xs font-medium">Rendering diagram...</span>
              </div>
          </div>
      );
  }

  return (
    <div 
      className="mermaid-container my-6 flex justify-center bg-white dark:bg-slate-950/50 p-4 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: svg }} 
    />
  );
};

export default MermaidBlock;
