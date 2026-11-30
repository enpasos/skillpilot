import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

/** A goal or task text of a unit-chapters book: Markdown with TeX, as the Cockpit renders it. */
export const GoalBookMarkdown: React.FC<{ text: string; className?: string; testId?: string }> = ({ text, className, testId }) => (
  <div
    data-testid={testId}
    className={`prose prose-slate max-w-none text-base leading-7 text-text-primary dark:prose-invert [&_table]:wrap-anywhere ${className ?? ''}`}
  >
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
      {text}
    </ReactMarkdown>
  </div>
)
