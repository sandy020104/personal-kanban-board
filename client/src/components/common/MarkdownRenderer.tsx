import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function MarkdownRenderer({ source }: { source: string }) {
  if (!source.trim()) {
    return <p className="text-sm italic text-slate-400">No description.</p>;
  }

  return (
    <div className="markdown-body text-sm text-slate-700">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{source}</ReactMarkdown>
    </div>
  );
}
