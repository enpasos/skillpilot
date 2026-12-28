/* eslint-disable react-refresh/only-export-components */
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { PublicLandingPanels } from '../../src/components/PublicLandingPanels'
import { LanguageProvider, useLanguage } from '../../src/contexts/LanguageContext'
import { ThemeProvider } from '../../src/contexts/ThemeContext'
import { useTranslation } from '../../src/hooks/useTranslation'
import { PublicVideoView } from '../../src/views/PublicVideoView'
import '../../src/index.css'

function Home() {
  const { language } = useLanguage(), { startPage } = useTranslation()
  return <PublicLandingPanels language={language} accessBanner={startPage.banner} onStartLearning={() => { document.body.dataset.started = 'true' }} onOpenCoursePlanning={() => undefined} />
}
function Address() { return <output data-testid="address" className="sr-only">{useLocation().pathname}</output> }

createRoot(document.getElementById('root')!).render(
  <MemoryRouter initialEntries={[new URLSearchParams(window.location.search).get('page') ?? '/']}>
    <LanguageProvider><ThemeProvider>
      <Address />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/coaching/:lang?" element={<PublicVideoView route="/coaching" />} />
      </Routes>
    </ThemeProvider></LanguageProvider>
  </MemoryRouter>,
)
