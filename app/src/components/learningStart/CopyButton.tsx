import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'

/** Copies a text and says so for a moment. `onFail` helps where a browser has no clipboard. */
export function CopyButton({ text, copy, onFail }: { text: string; copy: { copy: string; copied: string }; onFail?: () => void }) {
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
      onFail?.()
    }
  }
  return <button type="button" className="ls-pill" onClick={() => void copyText()}>
    {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}<span aria-live="polite">{copied ? copy.copied : copy.copy}</span>
  </button>
}
