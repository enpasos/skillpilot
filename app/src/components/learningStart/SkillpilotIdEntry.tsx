import { useRef } from 'react'
import { ArrowRight, Check, Database, FileDown, FileUp, KeyRound } from 'lucide-react'
import { useTranslation } from '../../hooks/useTranslation'
import type { LearningStartCopy } from '../../utils/learningStartCopy'
import type { SkillpilotIdSource } from '../../utils/skillpilotId'
import { Question } from './Question'
import { SkillpilotIdRetention } from './SkillpilotIdRetention'

/** What both places need where a learner enters an ID: the first page and the page of the ID. */
export interface SkillpilotIdField {
  id: string
  busy: boolean
  checking: boolean
  loadingFile: boolean
  remember: boolean
  /** What happened to the ID or its file. */
  message: React.ReactNode
  onChange: (id: string) => void
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onRememberChange: (remember: boolean) => void
  onNext: () => void
}

function IdInput({ id, busy, placeholder, onChange }: Pick<SkillpilotIdField, 'id' | 'busy' | 'onChange'> & { placeholder: string }) {
  return <input id="skillpilotIdInput" type="text" value={id} onChange={event => onChange(event.target.value)} disabled={busy} placeholder={placeholder}
    autoComplete="off" autoCapitalize="off" spellCheck={false} required
    className="bg-white text-text-primary dark:bg-slate-950" />
}

/** The ID can also come from its protected file. */
function IdFile({ busy, loadingFile, label, className, onFileChange }: Pick<SkillpilotIdField, 'busy' | 'loadingFile' | 'onFileChange'> & { label?: string; className?: string }) {
  const t = useTranslation().startPage.login
  const fileInput = useRef<HTMLInputElement>(null)
  return <>
    <button type="button" className={className} title={label && t.loadIdFromFile} onClick={() => fileInput.current?.click()} disabled={busy}>
      <FileUp size={16} aria-hidden="true" />{loadingFile ? t.loadingIdFromFile : label ?? t.loadIdFromFile}</button>
    <input ref={fileInput} type="file" accept=".skillpilot,application/json" onChange={onFileChange} className="hidden" aria-label={t.loadIdFromFile} />
  </>
}

/** On the first page: whoever has an ID goes on with it, everybody else chooses a course below. It opens as soon as there is an ID. */
export function KnownSkillpilotId({ copy, ...field }: SkillpilotIdField & { copy: LearningStartCopy['known'] }) {
  const { id, busy, checking, remember, message, onRememberChange, onNext } = field
  const t = useTranslation().startPage.login
  return <form className="ls-known ls-card" data-open={!!id || undefined} onSubmit={event => { event.preventDefault(); onNext() }}>
    <KeyRound size={20} aria-hidden="true" />
    <label htmlFor="skillpilotIdInput">{copy.label}</label>
    <IdInput {...field} placeholder={copy.placeholder} />
    <div className="ls-links"><IdFile {...field} label={copy.file} /></div>
    <div aria-live="polite" className="ls-message">{message}</div>
    {id && <>
      <SkillpilotIdRetention remember={remember} disabled={busy} onChange={onRememberChange} />
      <button type="submit" className="ls-next" disabled={busy}>{checking ? t.checking : copy.next}<ArrowRight size={18} aria-hidden="true" /></button>
    </>}
  </form>
}

/** The page of the ID: the way back to a saved learning state, by the ID itself or by its protected file. */
export function SkillpilotIdEntry({ source, confirmed, copy, next, dataLabel, onSaveFile, onManageData, ...field }: SkillpilotIdField & {
  source: SkillpilotIdSource
  confirmed: boolean
  copy: LearningStartCopy['id']
  next: string
  dataLabel: string
  onSaveFile: () => void
  onManageData: () => void
}) {
  const { id, busy, checking, remember, message, onRememberChange, onNext } = field
  const t = useTranslation().startPage.login
  return <Question title={copy.title} text={copy.text}>
    <form className="ls-id ls-card" onSubmit={event => { event.preventDefault(); onNext() }}>
      <div>
        <label htmlFor="skillpilotIdInput">{t.directIdTitle}</label>
        <IdInput {...field} placeholder={t.idLabel} />
        {id && (source === 'file' || confirmed) && <p className="ls-id-state">
          <Check size={14} strokeWidth={2.6} aria-hidden="true" />{confirmed ? t.idConfirmed : t.idSourceFile}</p>}
        <div aria-live="polite" className="ls-message">{message}</div>
      </div>
      {id && <>
        <SkillpilotIdRetention remember={remember} disabled={busy} onChange={onRememberChange} />
        <div className="ls-links">
          <button type="button" onClick={onSaveFile} disabled={busy} title={t.idFileHint}><FileDown size={15} aria-hidden="true" />{t.saveIdToFile}</button>
          {confirmed && <button type="button" onClick={onManageData}><Database size={15} aria-hidden="true" />{dataLabel}</button>}
        </div>
      </>}
      <button type="submit" className="ls-next" disabled={!id || busy}>{checking ? t.checking : next}<ArrowRight size={18} aria-hidden="true" /></button>
      <div className="ls-id-file"><span>{copy.file}</span><IdFile {...field} className="ls-pill" /></div>
    </form>
  </Question>
}
