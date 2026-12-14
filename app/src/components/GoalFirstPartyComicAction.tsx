import React from 'react'
import { BookOpen, Download } from 'lucide-react'
import { comicPageForGoal, comicUnitForGoal } from '../utils/comicLinks'

interface Props {
  goalId: string
  language: 'de' | 'en'
}

// The comics are static pages outside the application, so both links are plain anchors.
export const GoalFirstPartyComicAction: React.FC<Props> = ({ goalId, language }) => {
  const de = language === 'de'
  const comic = comicPageForGoal(goalId, language)

  if (comic) {
    return (
      <section
        aria-label={de ? 'Ideen-Comic zu diesem Lernziel' : 'Idea comic for this learning goal'}
        data-testid="goal-first-party-comic-action"
        className="mt-4 flex flex-wrap items-center gap-2.5"
      >
        <a
          href={comic.path}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3.5 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-sky-300 transition-colors"
        >
          <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>
            {de ? `Ideen-Comic: ${comic.title}` : `Idea Comic: ${comic.title}`}
            <span className="sr-only">{de ? ' (neuer Tab)' : ' (new tab)'}</span>
          </span>
        </a>

        <a
          href={comic.pdfPath}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-color bg-sidebar-bg/70 px-3 py-2 text-xs font-medium text-text-secondary hover:border-sky-500/50 hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 transition-colors"
        >
          <Download aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-sky-500" />
          <span>
            {de ? 'Blatt zum Ausdrucken (PDF · CC BY 4.0)' : 'Printable sheet (PDF · CC BY 4.0)'}
            <span className="sr-only">{de ? ' (neuer Tab)' : ' (new tab)'}</span>
          </span>
        </a>
      </section>
    )
  }

  const unit = comicUnitForGoal(goalId, language)
  if (unit) {
    return (
      <section
        aria-label={de ? 'Ideen-Comics zu dieser Einheit' : 'Idea comics for this unit'}
        data-testid="unit-first-party-comics-action"
        className="mt-4"
      >
        <a
          href={unit.path}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3.5 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-sky-300 transition-colors"
        >
          <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>
            {de
              ? `Alle ${unit.comicCount} Ideen-Comics dieser Einheit mit Blättern zum Ausdrucken`
              : `All ${unit.comicCount} idea comics of this unit with printable sheets`}
            <span className="sr-only">{de ? ' (neuer Tab)' : ' (new tab)'}</span>
          </span>
        </a>
      </section>
    )
  }

  return null
}
