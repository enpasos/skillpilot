import React from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Download } from 'lucide-react'
import {
  buildComicRoutePath,
  findLinearAlgebraComicByGoalId,
  isLinearAlgebraU1OverviewGoalId,
  type ComicLanguage,
} from '../data/linearAlgebraComics'

interface Props {
  goalId: string
  language: ComicLanguage
}

export const GoalFirstPartyComicAction: React.FC<Props> = ({ goalId, language }) => {
  if (import.meta.env.MODE === 'package-consumer') return null

  const de = language === 'de'
  const comic = findLinearAlgebraComicByGoalId(goalId)

  if (comic) {
    const edition = comic[language]
    if (!edition.imagePath) return null
    const comicRoute = buildComicRoutePath(comic, language)

    return (
      <section
        aria-label={de ? 'Ideen-Comic zu diesem Lernziel' : 'Idea comic for this learning goal'}
        data-testid="goal-first-party-comic-action"
        className="mt-4 flex flex-wrap items-center gap-2.5"
      >
        <Link
          to={comicRoute}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3.5 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-sky-300 transition-colors"
        >
          <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>
            {de ? `Ideen-Comic: ${edition.title}` : `Idea Comic: ${edition.title}`}
            <span className="sr-only">{de ? ' (neuer Tab)' : ' (new tab)'}</span>
          </span>
        </Link>

        {edition.oerPdfPath && (
          <a
            href={edition.oerPdfPath}
            download
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-color bg-sidebar-bg/70 px-3 py-2 text-xs font-medium text-text-secondary hover:border-sky-500/50 hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 transition-colors"
          >
            <Download aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-sky-500" />
            <span>{de ? 'DIN-A4-Blatt (PDF · CC BY 4.0)' : 'A4 Handout (PDF · CC BY 4.0)'}</span>
          </a>
        )}
      </section>
    )
  }

  if (isLinearAlgebraU1OverviewGoalId(goalId)) {
    return (
      <section
        aria-label={de ? 'Ideen-Comics zu dieser Einheit' : 'Idea comics for this unit'}
        data-testid="unit-first-party-comics-action"
        className="mt-4"
      >
        <Link
          to="/comics"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3.5 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-sky-300 transition-colors"
        >
          <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>
            {de
              ? 'Alle 7 U1-Ideen-Comics & A4-OER-Blätter öffnen'
              : 'Open all 7 U1 Idea Comics & A4 OER Handouts'}
            <span className="sr-only">{de ? ' (neuer Tab)' : ' (new tab)'}</span>
          </span>
        </Link>
      </section>
    )
  }

  return null
}
