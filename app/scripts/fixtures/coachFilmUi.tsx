/* eslint-disable react-refresh/only-export-components */
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { PublicLandingPanels } from '../../src/components/PublicLandingPanels'
import { LanguageProvider, useLanguage } from '../../src/contexts/LanguageContext'
import { ThemeProvider } from '../../src/contexts/ThemeContext'
import { PublicVideoView } from '../../src/views/PublicVideoView'
import { StoryView } from '../../src/views/StoryView'
import '../../src/index.css'

function Home() {
  const { language } = useLanguage()
  return <PublicLandingPanels language={language} onStartLearning={() => { document.body.dataset.started = 'true' }} onOpenCoursePlanning={() => undefined} />
}
function Address() { const { pathname, search, hash } = useLocation(); return <output data-testid="address" className="sr-only">{pathname}{search}{hash}</output> }

createRoot(document.getElementById('root')!).render(
  <MemoryRouter initialEntries={[new URLSearchParams(window.location.search).get('page') ?? '/']}>
    <LanguageProvider><ThemeProvider>
      <Address />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/coaching/:lang?" element={<PublicVideoView route="/coaching" />} />
        <Route path="/quickstart/:lang?" element={<StoryView />} />
      </Routes>
    </ThemeProvider></LanguageProvider>
  </MemoryRouter>,
)
