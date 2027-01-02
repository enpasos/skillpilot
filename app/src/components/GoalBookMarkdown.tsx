import React from 'react'
import ReactMarkdown, { type ExtraProps } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

/** A paragraph that is bold as a whole works as a heading. On paper it stays with the text below it. */
const Paragraph = ({ node, children }: React.ComponentProps<'p'> & ExtraProps) => {
  const [only, ...more] = (node?.children ?? []).filter(child => child.type !== 'text' || child.value.trim())
  return <p className={!more.length && only?.type === 'element' && only.tagName === 'strong' ? 'text-heading' : undefined}>{children}</p>
}

/** A goal or task text of a book: Markdown with TeX, as the Cockpit renders it. */
export const GoalBookMarkdown: React.FC<{ text: string; className?: string; testId?: string }> = ({ text, className, testId }) => (
  <div
    data-testid={testId}
    className={`prose prose-slate max-w-none text-base leading-7 text-text-primary dark:prose-invert [&_table]:wrap-anywhere ${className ?? ''}`}
  >
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]} components={{ p: Paragraph }}>
      {text}
    </ReactMarkdown>
  </div>
)
