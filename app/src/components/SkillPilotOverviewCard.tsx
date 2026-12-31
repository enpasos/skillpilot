import { BookOpenText, HandHeart, Headphones } from 'lucide-react'
import { Fragment, useId } from 'react'
import { Link } from 'react-router-dom'
import type { LabelLanguage } from '../utils/filterLabels'
import { getSkillPilotOverviewCopy } from '../utils/skillPilotOverviewCopy'
import { landingPill } from './landingPill'

/** The idea behind SkillPilot on the start page. Vision and mission stand in full on the overview page. */
export const SkillPilotOverviewCard = ({ language }: { language: LabelLanguage }) => {
  const { card, principles } = getSkillPilotOverviewCopy(language)
  const headingId = useId()
  const links = [
    { icon: BookOpenText, label: card.whitepaperAction, testId: 'skillpilot-overview-format-whitepaper', to: `/whitepaper/${language}#whitepaper` },
    { icon: Headphones, label: card.audioAction, testId: 'skillpilot-overview-format-audio', to: `/whitepaper/${language}?play=audio#audio` },
    { icon: HandHeart, label: card.contributeAction, testId: 'public-landing-action-curriculum-champions', to: '/curricula' },
  ]

  return (
    <article
      data-testid="skillpilot-overview-entry"
      className="group relative overflow-hidden rounded-xl border border-border-color bg-white/50 p-6 transition-all duration-300 hover:border-emerald-400/70 hover:shadow-md focus-within:border-emerald-500 focus-within:shadow-md dark:bg-slate-800/50 dark:hover:border-emerald-500/60 dark:focus-within:border-emerald-400"
    >
      <h2
        id={headingId}
        data-testid="skillpilot-overview-heading"
        className="public-landing-idea-title text-text-primary transition-colors group-hover:text-emerald-700 group-focus-within:text-emerald-700 dark:group-hover:text-emerald-300 dark:group-focus-within:text-emerald-300"
      >
        {principles.vision.tagline.match(/\S[^.]*\./gu)!.map((sentence, index) => <Fragment key={sentence}>{index > 0 && ' '}<span className="block">{sentence}</span></Fragment>)}
      </h2>
      <p data-testid="skillpilot-overview-card-description" className="mt-2.5 text-sm leading-relaxed text-text-secondary">
        {card.description}
      </p>
      <ul aria-labelledby={headingId} data-testid="skillpilot-overview-actions" className="mt-4 flex flex-wrap items-center gap-2">
        {links.map(({ icon: Icon, label, testId, to }) => (
          <li key={testId}>
            <Link to={to} data-testid={testId} className={landingPill.overview}>
              <Icon size={15} className="shrink-0 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  )
}
