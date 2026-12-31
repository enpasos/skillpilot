import { useState } from 'react'
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { ShieldCheck } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import { getLegalTermsCopy } from '../utils/legalTermsCopy'
import { acceptCurrentTerms } from '../utils/legalTermsAcceptance'

export function TermsAcceptance({ onAccepted }: { onAccepted: () => void }) {
  const { language } = useLanguage()
  const legalCopy = getLegalTermsCopy(language)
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
    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-100">
      <div className="flex items-start gap-3">
        <ShieldCheck size={18} className="mt-1 shrink-0 text-amber-600 dark:text-amber-300" />
        <div className="min-w-0">
          <div className="prose prose-sm max-w-none text-amber-950 dark:prose-invert dark:text-amber-100 prose-h1:mb-3 prose-h1:text-xl prose-h1:leading-snug">
            <ReactMarkdown>{legalCopy.summary}</ReactMarkdown>
          </div>
          <p className="mt-2 text-xs leading-relaxed">
            {legalCopy.detailsPrefix}
            <Link to="/legal" target="_blank" rel="noopener noreferrer" className="font-semibold text-sky-700 underline dark:text-sky-300">
              {legalCopy.detailsLinkLabel}
            </Link>
            {legalCopy.detailsSuffix}
          </p>
          <label className="mt-3 flex cursor-pointer items-start gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={termsChecked}
              onChange={event => setTermsChecked(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-amber-300 accent-sky-600"
            />
            <span>{legalCopy.acceptanceLabel}</span>
          </label>
          <button
            type="button"
            onClick={handleAcceptTerms}
            disabled={!termsChecked}
            className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 dark:disabled:bg-slate-700 dark:disabled:text-slate-300"
          >
            {legalCopy.confirmButton}
          </button>
          {termsStorageFailed && (
            <p role="alert" className="mt-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {legalCopy.storageError}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
