import { useRef, type ReactNode } from 'react'
import type { LearningStartCopy } from '../../utils/learningStartCopy'
import { CopyButton } from './CopyButton'

interface CopiedTextProps {
  text: string
  testId?: string
  copy: Pick<LearningStartCopy['key'], 'copy' | 'copied'>
  /** Further buttons beside the one that copies. */
  children?: ReactNode
}

/** A text with the button that copies it. Without the clipboard the text is marked, ready to be copied by hand. */
export function CopiedText({ text, testId, copy, children }: CopiedTextProps) {
  const code = useRef<HTMLElement>(null)
  return <>
    <code ref={code} data-testid={testId}>{text}</code>
    <div>
      <CopyButton text={text} copy={copy} onFail={() => { if (code.current) window.getSelection()?.selectAllChildren(code.current) }} />
      {children}
    </div>
  </>
}
