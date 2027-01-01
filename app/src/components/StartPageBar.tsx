import { Github, Send } from 'lucide-react'
import { LanguageToggle } from './LanguageToggle'
import { ThemeToggle } from './ThemeToggle'

interface StartPageBarProps {
  /** The page has a title of its own, so the name of SkillPilot is no heading here. */
  titled?: boolean
  /** For a page whose address names its language. */
  onChooseLanguage?: (language: 'de' | 'en') => void
}

/** The bar above the start page, the way into learning and the quickstart. */
export function StartPageBar({ titled = false, onChooseLanguage }: StartPageBarProps) {
  const Name = titled ? 'p' : 'h1'
  return <div className="w-full flex justify-between items-center mb-3 gap-2 max-w-[1440px] sm:mb-4">
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
      <Send size={30} strokeWidth={2} className="h-6 w-6 sm:h-[30px] sm:w-[30px] text-amber-500" aria-hidden="true" />
      <Name className="text-lg min-[360px]:text-xl sm:text-2xl font-bold tracking-tight text-text-primary">SkillPilot</Name>
    </div>
    <div className="flex items-center gap-2 sm:gap-4">
      <a
        href="https://github.com/enpasos/skillpilot"
        target="_blank"
        rel="noopener noreferrer"
        className="text-text-secondary hover:text-text-primary transition-colors"
        title="SkillPilot on GitHub"
      >
        <Github size={20} />
      </a>
      <LanguageToggle onChoose={onChooseLanguage} />
      <ThemeToggle />
    </div>
  </div>
}
