import React from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { LabelLanguage } from '../utils/filterLabels'
import { COACH_ROWS, getCoachProviderMatrixCopy, type CoachProviderMatrixCopy } from '../utils/coachProviderMatrixCopy'

/** The way to the guide, and the rules in the words of the provider. */
const Onward: React.FC<Pick<CoachProviderMatrixCopy['trial'], 'guide' | 'sources'>> = ({ guide, sources }) => <footer>
  <p className="faq-links"><Link to={guide.to}>{guide.label}<ArrowRight size={16} aria-hidden="true" /></Link></p>
  <p className="faq-sources"><span>{sources.label}:</span>{sources.links.map(({ label, href }) => <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={13} aria-hidden="true" /></a>)}</p>
</footer>

/** A card for each way that is open, and below them the one that is only being tried out. Cards side by side share the lines of their rows. */
export const CoachProviderMatrix: React.FC<{ language: LabelLanguage }> = ({ language }) => {
  const { rows, coaches, trial } = getCoachProviderMatrixCopy(language)
  return <div className="faq-coaches" data-testid="coach-comparison">
    {coaches.map(({ id, name, state, answers, guide, sources }) => <section key={id} className="faq-coach ls-card" data-coach={id} aria-labelledby={`coach-${id}`}>
      <header><h2 id={`coach-${id}`}>{name}</h2><p>{state}</p></header>
      <dl>{COACH_ROWS.map(row => <div key={row}><dt>{rows[row]}</dt><dd>{answers[row]}</dd></div>)}</dl>
      <Onward guide={guide} sources={sources} />
    </section>)}
    <section className="faq-trial" data-coach="gemini" aria-labelledby="coach-gemini">
      <header><h2 id="coach-gemini">{trial.name}</h2><p>{trial.state}</p></header>
      <p>{trial.text}</p>
      <Onward guide={trial.guide} sources={trial.sources} />
    </section>
  </div>
}
