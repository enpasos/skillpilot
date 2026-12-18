import React from 'react'

import { CoachProviderMatrix } from '../components/CoachProviderMatrix'
import { LanguageToggle } from '../components/LanguageToggle'
import { BackLink } from '../components/BackLink'
import { PublicPageHeader } from '../components/PublicPageHeader'
import { ThemeToggle } from '../components/ThemeToggle'
import { useLanguage } from '../contexts/LanguageContext'

const viewCopy = {
  de: {
    title: 'SkillPilot einrichten',
    subtitle: 'Diese Detailübersicht ist nur für die erste Einrichtung oder einen Kontowechsel gedacht. Für dein tägliches Lernen brauchst du sie nicht.',
  },
  en: {
    title: 'Set up SkillPilot',
    subtitle: 'This detailed overview is only for your first setup or when you change accounts. You do not need it for everyday learning.',
  },
} as const

export const CoachProviderMatrixView: React.FC = () => {
  const { language } = useLanguage()
  const selectedLanguage = language === 'en' ? 'en' : 'de'
  const copy = viewCopy[selectedLanguage]

  return (
    <div className="min-h-screen bg-chat-bg px-4 py-6 text-text-primary transition-colors sm:px-6 lg:px-10">
      <main className="mx-auto w-full max-w-[1800px]">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <BackLink />
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>

        <PublicPageHeader
          align="left"
          className="max-w-5xl"
          title={copy.title}
          subtitle={copy.subtitle}
        />

        <CoachProviderMatrix language={selectedLanguage} />
      </main>
    </div>
  )
}
