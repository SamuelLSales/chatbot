import { Fragment } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChevronRight, Navigation } from 'lucide-react';
import type { Components } from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
}

const MENU_PATH_SEPARATOR = /\s*(?:>|→|»)\s*/;

function isMenuPath(text: string): boolean {
  if (text.includes('\n')) return false;
  const parts = text.split(MENU_PATH_SEPARATOR).filter(Boolean);
  return parts.length >= 2 && text.length <= 160;
}

function MenuPathBadge({ pathText }: { pathText: string }) {
  const segments = pathText
    .split(MENU_PATH_SEPARATOR)
    .map((segment) => segment.trim())
    .filter(Boolean);

  return (
    <span className="inline-flex flex-wrap items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 align-middle text-[0.82rem] font-medium text-sky-900 dark:border-sky-800/80 dark:bg-sky-950/70 dark:text-sky-200">
      <Navigation className="h-3 w-3 shrink-0 text-sky-600 dark:text-sky-400" />
      {segments.map((segment, index) => (
        <Fragment key={`${segment}-${index}`}>
          <span>{segment}</span>
          {index < segments.length - 1 && (
            <ChevronRight className="h-3 w-3 shrink-0 text-sky-400 dark:text-sky-500" />
          )}
        </Fragment>
      ))}
    </span>
  );
}

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h1 className="mb-3 mt-4 border-b border-slate-200 pb-1.5 text-lg font-bold text-slate-900 first:mt-0 dark:border-slate-700 dark:text-slate-100">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2.5 mt-4 text-base font-bold text-slate-900 first:mt-0 dark:text-slate-100">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2 mt-3 text-[0.95rem] font-semibold text-slate-800 first:mt-0 dark:text-slate-200">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mb-2.5 leading-relaxed text-slate-700 last:mb-0 dark:text-slate-200">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="mb-3 list-disc space-y-1.5 pl-5 text-slate-700 last:mb-0 dark:text-slate-200">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 list-decimal space-y-1.5 pl-5 text-slate-700 last:mb-0 dark:text-slate-200">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-900 dark:text-white">
      {children}
    </strong>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-3 rounded-r-lg border-l-4 border-[var(--brand-primary)] bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-[var(--brand-primary)] underline decoration-[var(--brand-primary)]/40 underline-offset-2 hover:decoration-[var(--brand-primary)]"
    >
      {children}
    </a>
  ),
  hr: () => (
    <hr className="my-4 border-slate-200 dark:border-slate-700" />
  ),
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-700">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-slate-100/90 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      {children}
    </thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900/40">
      {children}
    </tbody>
  ),
  tr: ({ children }) => (
    <tr className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
      {children}
    </tr>
  ),
  th: ({ children }) => (
    <th className="whitespace-nowrap px-3.5 py-2.5 font-semibold">{children}</th>
  ),
  td: ({ children }) => (
    <td className="px-3.5 py-2.5 align-top text-slate-700 dark:text-slate-200">
      {children}
    </td>
  ),
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-3.5 text-xs leading-relaxed text-slate-100 dark:border-slate-700 dark:bg-slate-950">
      {children}
    </pre>
  ),
  code: ({ className, children, ...props }) => {
    const rawText = String(children).replace(/\n$/, '');
    const isBlock = Boolean(className) || rawText.includes('\n');

    if (isBlock) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }

    if (isMenuPath(rawText)) {
      return <MenuPathBadge pathText={rawText} />;
    }

    return (
      <code
        className="rounded border border-slate-200/80 bg-slate-100 px-1.5 py-0.5 font-mono text-[0.82rem] text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-200"
        {...props}
      >
        {children}
      </code>
    );
  },
};

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="text-[0.94rem]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

