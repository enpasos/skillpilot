import React from 'react'
import { Download } from 'lucide-react'
import { comicPageForGoal } from '../utils/comicLinks'
import { MathText } from './MathText'

interface Props {
  goalId: string
  language: 'de' | 'en'
}

// A comic belongs to exactly one learning goal and stands in that goal's card: the comic with its
// preview and the printable sheet. The comics are static pages outside the application, so both
// links are plain anchors. A formula in the comic's title is set like every formula of the app.
export const GoalFirstPartyComicAction: React.FC<Props> = ({ goalId, language }) => {
  const de = language === 'de'
  const comic = comicPageForGoal(goalId, language)
  if (!comic) return null
  return (
    <section
      aria-label={de ? 'Ideen-Comic zu diesem Lernziel' : 'Idea comic for this learning goal'}
      data-testid="goal-first-party-comic-action"
      className="mt-4 flex flex-wrap items-stretch gap-2.5"
    >
      <a
        href={comic.path}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="goal-comic-link"
        className="flex max-w-md items-start gap-3 rounded-lg border border-sky-500/40 bg-sky-500/10 p-2 pr-3.5 text-sky-700 hover:bg-sky-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-sky-300 transition-colors"
      >
        <img src={comic.thumbPath} alt="" loading="lazy" width={72} height={128}
          className="h-32 w-[72px] shrink-0 rounded bg-white object-cover" data-testid="goal-comic-preview" />
        <span className="flex min-w-0 flex-col gap-1.5 pt-0.5">
          <span className="text-xs font-medium text-text-secondary">{de ? 'Ideen-Comic' : 'Idea comic'}</span>
          <MathText className="text-sm font-semibold leading-snug" text={comic.title} />
          <span className="text-xs">
            {de ? 'Comic öffnen ↗' : 'Open comic ↗'}
            <span className="sr-only">{de ? ' (neuer Tab)' : ' (new tab)'}</span>
          </span>
        </span>
      </a>

      <a
        href={comic.pdfPath}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-1.5 self-end rounded-lg border border-border-color bg-sidebar-bg/70 px-3 py-2 text-xs font-medium text-text-secondary hover:border-sky-500/50 hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 transition-colors"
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
