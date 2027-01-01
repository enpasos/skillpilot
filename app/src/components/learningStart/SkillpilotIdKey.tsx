import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Copy, FileDown, KeyRound } from 'lucide-react'
import { useTranslation } from '../../hooks/useTranslation'
import type { LearningStartCopy } from '../../utils/learningStartCopy'
import { Question } from './Question'
import { SkillpilotIdRetention } from './SkillpilotIdRetention'

/** An ID with the button that copies it. Without the clipboard the ID is marked, ready to be copied by hand. */
function CopiedId({ id, testId, copy, children }: { id: string; testId: string; copy: LearningStartCopy['key']; children?: React.ReactNode }) {
  const code = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2500)
    return () => clearTimeout(timer)
  }, [copied])
  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(id)
      setCopied(true)
    } catch {
      if (code.current) window.getSelection()?.selectAllChildren(code.current)
    }
  }
  return <>
    <code ref={code} data-testid={testId}>{id}</code>
    <div>
      <button type="button" className="ls-pill" onClick={() => void copyId()}>
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}<span aria-live="polite">{copied ? copy.copied : copy.copy}</span>
      </button>
      {children}
    </div>
  </>
}

/** A new SkillPilot ID is shown once as a step of its own, because it is the only key to the learning state. */
export function SkillpilotIdKey({ id, presentId, presentStays, first, copy, remember, busy, message, onRememberChange, onSaveFile, onNext }: {
  id: string
  /** The ID that gives way to the new one. Its learner sees it once more, because nobody else can restore it. */
  presentId?: string
  /** The browser goes on remembering the present ID, so the next visit opens that one. */
  presentStays?: boolean
  /** The course comes after the key. */
  first?: boolean
  copy: LearningStartCopy['key']
  remember: boolean
  busy: boolean
  /** What happened to the protected file. */
  message: React.ReactNode
  onRememberChange: (remember: boolean) => void
  onSaveFile: () => void
  onNext: () => void
}) {
  const t = useTranslation().startPage.login
  return <Question title={first ? copy.newTitle : copy.title} text={copy.text}>
    <div className="ls-key ls-card">
      <span className="ls-key-sign"><KeyRound size={30} strokeWidth={1.8} aria-hidden="true" /></span>
      <CopiedId id={id} testId="new-skillpilot-id" copy={copy}>
        <button type="button" className="ls-pill" onClick={onSaveFile} disabled={busy} title={t.idFileHint}><FileDown size={16} aria-hidden="true" />{copy.save}</button>
      </CopiedId>
      <div aria-live="polite" className="ls-message">{message}</div>
    </div>
    {presentId && <div className="ls-present ls-card"><p>{presentStays ? copy.presentStays : copy.present}</p><CopiedId id={presentId} testId="present-skillpilot-id" copy={copy} /></div>}
    <SkillpilotIdRetention remember={remember} disabled={busy} onChange={onRememberChange} />
    <div className="ls-onward"><button type="button" className="ls-next" onClick={onNext} disabled={busy}>{first ? copy.toCourse : copy.next}<ArrowRight size={18} aria-hidden="true" /></button></div>
  </Question>
}
