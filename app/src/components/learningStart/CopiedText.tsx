import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import type { LearningStartCopy } from '../../utils/learningStartCopy'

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
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2500)
    return () => clearTimeout(timer)
  }, [copied])
  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      if (code.current) window.getSelection()?.selectAllChildren(code.current)
    }
  }
  return <>
    <code ref={code} data-testid={testId}>{text}</code>
    <div>
      <button type="button" className="ls-pill" onClick={() => void copyText()}>
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}<span aria-live="polite">{copied ? copy.copied : copy.copy}</span>
      </button>
      {children}
    </div>
  </>
}
