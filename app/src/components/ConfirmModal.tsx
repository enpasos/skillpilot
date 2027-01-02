import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import './confirmModal.css'

interface ConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  children: ReactNode
  confirmText?: string
  /** The action takes something away. */
  isRemoval?: boolean
  confirmDisabled?: boolean
}

/** A question before something that cannot simply be taken back. The browser keeps the focus inside and closes it with Escape. */
export function ConfirmModal({ isOpen, onClose, onConfirm, title, children, confirmText, isRemoval, confirmDisabled }: ConfirmModalProps) {
  const { language } = useLanguage(), dialog = useRef<HTMLDialogElement>(null), titleId = useId()
  useEffect(() => {
    if (isOpen && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [isOpen])
  if (!isOpen) return null
  // A dialog that closes gives the focus back to what has opened it. One that only leaves the page does not.
  const leaveBy = (then: () => void) => { dialog.current?.close(); then() }
  return <dialog ref={dialog} className="confirm-modal" aria-labelledby={titleId} onCancel={event => { event.preventDefault(); leaveBy(onClose) }}
    onClick={event => { if (event.target === event.currentTarget) leaveBy(onClose) }}>
    <div>
      <h2 id={titleId}>{title}</h2>
      <div className="confirm-modal-text">{children}</div>
      <div className="confirm-modal-actions">
        <button type="button" onClick={() => leaveBy(onClose)}>{language === 'en' ? 'Cancel' : 'Abbrechen'}</button>
        <button type="button" data-confirm={isRemoval ? 'remove' : 'do'} disabled={confirmDisabled} onClick={() => leaveBy(onConfirm)}>{confirmText ?? (language === 'en' ? 'Confirm' : 'Bestätigen')}</button>
      </div>
    </div>
  </dialog>
}
