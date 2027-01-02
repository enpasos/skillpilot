import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { isValidTrainerClassFilePassword } from '../utils/trainerClassFile'
import type { TrainerClassFileCopy } from '../utils/trainerClassFileCopy'
import './confirmModal.css'

/** The password of a saved course: chosen twice before the file is written, asked for once before it is read. */
export function TrainerClassFilePasswordDialog({ mode, fileName = '', busy, error, copy, onClose, onClearError, onSubmit }: {
  mode: 'export' | 'import'
  fileName?: string
  busy: boolean
  error: string
  copy: TrainerClassFileCopy['dialog']
  onClose: () => void
  onClearError: () => void
  onSubmit: (password: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null), field = useRef<HTMLInputElement>(null), [opener] = useState(() => document.activeElement)
  const [password, setPassword] = useState(''), [repeated, setRepeated] = useState(''), [isShown, setShown] = useState(false), [mistake, setMistake] = useState('')
  const isNew = mode === 'export', trouble = mistake || error
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
    field.current?.focus()
    return () => { if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true }) }
  }, [opener])
  const change = (set: (value: string) => void) => (value: string) => {
    set(value)
    setMistake('')
    onClearError()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found = !isValidTrainerClassFilePassword(password) ? copy.passwordTooShort : isNew && password !== repeated ? copy.passwordsMismatch : ''
    setMistake(found)
    if (found) field.current?.focus()
    else onSubmit(password)
  }
  const input = { type: isShown ? 'text' : 'password', disabled: busy, maxLength: 256, autoComplete: isNew ? 'new-password' : 'off', 'aria-invalid': trouble ? true : undefined, 'aria-describedby': trouble ? 'course-file-trouble' : isNew ? 'course-file-hint' : undefined } as const

  return <dialog ref={dialog} className="confirm-modal" aria-labelledby="course-file-title" aria-describedby="course-file-text" onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <form onSubmit={submit} noValidate>
      <h2 id="course-file-title">{isNew ? copy.exportTitle : copy.importTitle}</h2>
      <p id="course-file-text" className="confirm-modal-text">{isNew ? copy.exportDescription : copy.importDescription.replace('{{fileName}}', fileName)}</p>
      <div className="confirm-modal-field">
        <label htmlFor="course-file-password">{copy.passwordLabel}</label>
        <input ref={field} id="course-file-password" {...input} value={password} onChange={event => change(setPassword)(event.target.value)} />
        <button type="button" disabled={busy} aria-label={isShown ? copy.hidePassword : copy.showPassword} title={isShown ? copy.hidePassword : copy.showPassword} onClick={() => setShown(!isShown)}>{isShown ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
      </div>
      {isNew && <div className="confirm-modal-field">
        <label htmlFor="course-file-repeated">{copy.confirmPasswordLabel}</label>
        <input id="course-file-repeated" {...input} value={repeated} onChange={event => change(setRepeated)(event.target.value)} />
      </div>}
      {isNew && <p id="course-file-hint" className="confirm-modal-text">{copy.passwordHint}</p>}
      {trouble && <p id="course-file-trouble" className="confirm-modal-trouble" role="alert">{trouble}</p>}
      <div className="confirm-modal-actions">
        <button type="button" disabled={busy} onClick={onClose}>{copy.cancel}</button>
        <button type="submit" data-confirm="do" disabled={busy}>{busy ? isNew ? copy.encrypting : copy.decrypting : isNew ? copy.exportAction : copy.importAction}</button>
      </div>
    </form>
  </dialog>
}
