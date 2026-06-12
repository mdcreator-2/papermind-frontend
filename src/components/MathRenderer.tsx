'use client';

import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

/**
 * MathRenderer — Renders markdown content with LaTeX math support.
 *
 * Uses react-markdown with remark-math + rehype-katex plugins to render:
 * - Inline math: $E = mc^2$
 * - Display math: $$\\frac{a}{b}$$
 *
 * This is the KEY differentiator for the hackathon — most research
 * paper explainers don't render math well. We do.
 */

interface MathRendererProps {
  /** Markdown content with LaTeX math notation */
  content: string;
  /** Additional CSS class names */
  className?: string;
}

export default function MathRenderer({ content, className = '' }: MathRendererProps) {
  return (
    <div className={`math-renderer ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
