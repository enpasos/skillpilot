import { ArrowRight, ArrowUpRight, ChevronDown, GraduationCap, Mail, Map as MapSign, MessagesSquare, PencilLine, Presentation, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BackLink } from '../components/BackLink'
import { PublicLandingFooter } from '../components/PublicLandingFooter'
import { StartPageBar } from '../components/StartPageBar'
import { useLanguage } from '../contexts/LanguageContext'
import { useNamedPlace } from '../hooks/useNamedPlace'
import { rememberPlace } from '../hooks/useReturnToPlace'
import { getFaqViewCopy, type FaqLink, type FaqQuestionCopy, type FaqSectionId } from '../utils/faqViewCopy'
import { getPublicLandingCopy } from '../utils/publicLandingCopy'
import { LEARNER_START_PATH } from '../utils/publicLearningMap'
import '../components/courseBox/courseBox.css'
import '../components/learningStart/learningStart.css'
import '../components/faq/faq.css'

const SIGNS: Readonly<Record<FaqSectionId, typeof MapSign>> = { about: MapSign, start: GraduationCap, coach: MessagesSquare, learning: PencilLine, data: ShieldCheck, teaching: Presentation }

function AnswerLink({ link }: { link: FaqLink }) {
  if ('to' in link) return <Link to={link.to}>{link.label}<ArrowRight size={16} aria-hidden="true" /></Link>
  return link.href.startsWith('mailto:')
    ? <a href={link.href}><Mail size={16} aria-hidden="true" />{link.label}</a>
    : <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}<ArrowUpRight size={16} aria-hidden="true" /></a>
}

/** One question. An open one writes its address, so it can be passed on and is open again after the way back. */
function Question({ item }: { item: FaqQuestionCopy }) {
  return <details id={item.id} className="faq-question" onToggle={event => { if (event.currentTarget.open) rememberPlace(item.id) }}>
    <summary><h3>{item.question}</h3><ChevronDown size={20} aria-hidden="true" /></summary>
    <div className="faq-answer">
      {item.answer.map(part => typeof part === 'string' ? <p key={part}>{part}</p>
        : <ul key={part[0].text}>{part.map(({ lead, text }) => <li key={text}>{lead && <><strong>{lead}:</strong> </>}{text}</li>)}</ul>)}
      {item.links && <ul className="faq-links">{item.links.map(link => <li key={link.label}><AnswerLink link={link} /></li>)}</ul>}
    </div>
  </details>
}

/** Every answer about SkillPilot in one place. The address of an answer opens it, such as /faq#cost. */
export function FaqView() {
  const { language: chosen } = useLanguage(), language = chosen === 'en' ? 'en' : 'de'
  const copy = getFaqViewCopy(language), landing = getPublicLandingCopy(language).learning
  const questions = new Map(copy.sections.flatMap(section => section.questions.map(({ id, question }) => [id, question] as const)))
  useNamedPlace()
  return <div className="learning-start-page lum-palette relative flex min-h-screen flex-col items-center px-4 pt-3 pb-5 text-text-primary transition-colors sm:px-8 sm:pt-4 lg:px-10">
    <StartPageBar titled />
    <main className="faq" data-testid="faq">
      <BackLink className="ls-back" />
      <header className="faq-opening">
        <div>
          <p className="public-landing-eyebrow">{landing.faqAction}</p>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
          <p className="faq-day">{copy.reviewedLabel}</p>
        </div>
        <nav aria-label={copy.shortcutsLabel}>
          <ul className="faq-bubbles">{copy.shortcuts.map(id => <li key={id}><Link to={`#${id}`}>{questions.get(id)}</Link></li>)}</ul>
        </nav>
      </header>
      <div className="faq-body">
        <nav className="faq-topics" aria-label={copy.topicsLabel}>
          <ul>{copy.sections.map(({ id, title }) => {
            const Sign = SIGNS[id]
            return <li key={id}><Link to={`#${id}`}><Sign size={18} aria-hidden="true" />{title}</Link></li>
          })}</ul>
        </nav>
        <div className="faq-sections">
          {copy.sections.map(({ id, title, questions: items }) => {
            const Sign = SIGNS[id]
            return <section key={id} id={id} aria-labelledby={`faq-${id}-title`}>
              <h2 id={`faq-${id}-title`}><span className="faq-sign"><Sign size={22} aria-hidden="true" /></span>{title}</h2>
              <div className="faq-list ls-card">{items.map(item => <Question key={item.id} item={item} />)}</div>
            </section>
          })}
          <section className="faq-contact ls-card" aria-labelledby="faq-contact-title">
            <div>
              <h2 id="faq-contact-title">{copy.contact.title}</h2>
              <p>{copy.contact.text}</p>
              <p className="faq-links"><a href={`mailto:${copy.contact.address}`}><Mail size={16} aria-hidden="true" />{copy.contact.address}</a></p>
            </div>
            <Link to={LEARNER_START_PATH} className="ls-next"><GraduationCap size={18} aria-hidden="true" />{landing.primaryAction}</Link>
          </section>
        </div>
      </div>
    </main>
    <PublicLandingFooter language={language} />
  </div>
}
