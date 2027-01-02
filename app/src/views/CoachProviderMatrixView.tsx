import { GraduationCap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BackLink } from '../components/BackLink'
import { CoachProviderMatrix } from '../components/CoachProviderMatrix'
import { PublicLandingFooter } from '../components/PublicLandingFooter'
import { StartPageBar } from '../components/StartPageBar'
import { useLanguage } from '../contexts/LanguageContext'
import { useNamedPlace } from '../hooks/useNamedPlace'
import { getCoachProviderMatrixCopy } from '../utils/coachProviderMatrixCopy'
import { getPublicLandingCopy } from '../utils/publicLandingCopy'
import { LEARNER_START_PATH } from '../utils/publicLearningMap'
import '../components/courseBox/courseBox.css'
import '../components/learningStart/learningStart.css'
import '../components/faq/faq.css'

/** Which coach suits me? The advice by age comes first, then what each of them needs and can do. */
export function CoachProviderMatrixView() {
  const { language: chosen } = useLanguage(), language = chosen === 'en' ? 'en' : 'de'
  const copy = getCoachProviderMatrixCopy(language), landing = getPublicLandingCopy(language).learning
  useNamedPlace()
  return <div className="learning-start-page lum-palette relative flex min-h-screen flex-col items-center px-4 pt-3 pb-5 text-text-primary transition-colors sm:px-8 sm:pt-4 lg:px-10">
    <StartPageBar titled />
    <main className="faq" data-testid="coach-setup">
      <BackLink className="ls-back" />
      <header className="faq-opening">
        <div>
          <p className="public-landing-eyebrow">{landing.faqAction}</p>
          <h1>{landing.access.compareAction}</h1>
          <p>{copy.lead}</p>
          <p className="faq-day">{copy.asOf}</p>
        </div>
        <dl className="faq-advice">{copy.advice.map(({ question, answer }) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}</dl>
      </header>
      <CoachProviderMatrix language={language} />
      <p className="faq-onward"><Link to={LEARNER_START_PATH} className="ls-next"><GraduationCap size={18} aria-hidden="true" />{landing.primaryAction}</Link></p>
    </main>
    <PublicLandingFooter language={language} />
  </div>
}
