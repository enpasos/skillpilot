import type { MouseEvent, ReactNode } from 'react'
import { PublicLandingFooter } from '../PublicLandingFooter'
import { StartPageBar } from '../StartPageBar'
import { useLanguage } from '../../contexts/LanguageContext'
import '../courseBox/courseBox.css'
import '../learningStart/learningStart.css'
import './trainer.css'

/** The paper of the start page, as for the learners. A course gives its page the colour of its subject. */
export function TrainerFrame({ view, look, top, onLeave, children }: {
  view: string
  look?: string
  top: ReactNode
  /** Asks before something unsaved is lost. Without it every link leads on at once. */
  onLeave?: (goOn: () => void) => void
  children: ReactNode
}) {
  const { language } = useLanguage()
  const askFirst = (event: MouseEvent<HTMLElement>) => {
    const way = (event.target as Element).closest<HTMLElement>('a[href], [data-language]')
    // A new tab takes nothing away here, and neither does the language that is shown already.
    if (!onLeave || !way || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || way.getAttribute('target') === '_blank' || way.dataset.language === language) return
    event.preventDefault()
    event.stopPropagation()
    onLeave(() => setTimeout(() => way.click()))
  }
  return <div data-page={view} onClickCapture={askFirst} className="tr-page learning-start-page lum-palette relative flex min-h-screen flex-col items-center px-4 pt-3 pb-5 text-text-primary transition-colors sm:px-8 sm:pt-4 lg:px-10">
    {/* The setup asks one question after the other, as the way into learning does: there the name of SkillPilot is the heading above them. */}
    <StartPageBar titled={view !== 'setup'} />
    <main className="ls tr" data-view={view} data-look={look}>
      <div className="ls-top">{top}</div>
      {children}
    </main>
    <PublicLandingFooter language={language === 'en' ? 'en' : 'de'} />
  </div>
}
