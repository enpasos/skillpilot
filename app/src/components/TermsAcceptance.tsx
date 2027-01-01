import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { KeyRound, MessageCircle, Sparkles, Trash2, type LucideIcon } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import { getLegalTermsCopy, type LegalTermsTopic } from '../utils/legalTermsCopy'
import { acceptCurrentTerms, hasAcceptedEarlierTerms } from '../utils/legalTermsAcceptance'

const TOPIC_ICONS: Record<LegalTermsTopic, LucideIcon> = {
  id: KeyRound,
  deletion: Trash2,
  coach: MessageCircle,
  mistakes: Sparkles,
}

const readAcceptedEarlierTerms = () => {
  try {
    return hasAcceptedEarlierTerms(window.localStorage)
  } catch {
    return false
  }
}

const LINK_CLASS = 'font-semibold text-sky-700 underline underline-offset-2 dark:text-sky-300'

/** The short form of the Terms before the start. One accepts the full text behind the link. */
export function TermsAcceptance({ onAccepted }: { onAccepted: () => void }) {
  const { language } = useLanguage()
  const legalCopy = getLegalTermsCopy(language)
  const headingId = useId()
  const [returning] = useState(readAcceptedEarlierTerms)
  const [termsChecked, setTermsChecked] = useState(false)
  const [termsStorageFailed, setTermsStorageFailed] = useState(false)
  function handleAcceptTerms() {
    try {
      acceptCurrentTerms(window.localStorage)
      setTermsStorageFailed(false)
      onAccepted()
    } catch {
      setTermsStorageFailed(true)
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-xl border border-border-color bg-white/70 p-4 text-sm leading-snug text-text-primary shadow-sm dark:bg-slate-900/50 sm:p-5"
    >
      <h2 id={headingId} className="text-lg font-bold">{legalCopy.title}</h2>
      <p className="mt-1 text-text-secondary">{legalCopy.intro}</p>
      {returning && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
          {legalCopy.changeNote}
        </p>
      )}
      <ul className="mt-3 space-y-2.5">
        {legalCopy.points.map(({ topic, lead, text }) => {
          const Icon = TOPIC_ICONS[topic]
          return (
            <li key={topic} className="flex items-start gap-2.5">
              <Icon size={17} aria-hidden="true" className="mt-px shrink-0 text-amber-600 dark:text-amber-300" />
              <p className="min-w-0"><strong className="font-semibold">{lead}</strong>{text}</p>
            </li>
          )
        })}
      </ul>
      <label className="mt-4 flex cursor-pointer items-start gap-2.5 border-t border-border-color pt-4">
        <input
          type="checkbox"
          checked={termsChecked}
          onChange={event => setTermsChecked(event.target.checked)}
          className="h-[18px] w-[18px] shrink-0 rounded border-border-color accent-sky-600"
        />
        <span className="min-w-0">
          {legalCopy.acceptancePrefix}
          <Link to="/legal" target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>{legalCopy.termsLinkLabel}</Link>
          {legalCopy.acceptanceSuffix}
        </span>
      </label>
      <button
        type="button"
        onClick={handleAcceptTerms}
        disabled={!termsChecked}
        className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 dark:disabled:bg-slate-700 dark:disabled:text-slate-300"
      >
        {legalCopy.confirmButton}
      </button>
      {termsStorageFailed && (
        <p role="alert" className="mt-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {legalCopy.storageError}
        </p>
      )}
      <p className="mt-3 text-center text-xs text-text-secondary">
        {legalCopy.version}
        {' · '}
        <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-text-primary">
          {legalCopy.privacyLinkLabel}
        </Link>
      </p>
    </section>
  )
}
