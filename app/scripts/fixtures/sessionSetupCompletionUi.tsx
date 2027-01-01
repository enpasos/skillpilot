/* eslint-disable react-refresh/only-export-components */
import React, { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import App from '../../src/App'
import { SessionSetup } from '../../src/components/SessionSetup'
import { LanguageProvider } from '../../src/contexts/LanguageContext'
import { ThemeProvider } from '../../src/contexts/ThemeContext'
import { readActiveSkillpilotId } from '../../src/utils/skillpilotIdBrowserStorage'

type Role = 'learner' | 'trainer' | 'explorer'

declare global {
  interface Window {
    __sessionSetupRoleProbe?: Role[]
    __sessionSetupStartProbe?: Array<{
      id: string
      landscapeId?: string
      role?: Role
    }>
  }
}

/** The test also serves this page at „/“. There it has the address and the history of a real browser, so going back and a reload can be tested. */
const FixtureRouter = ({ children }: { children: React.ReactNode }) => window.location.pathname === '/'
  ? <BrowserRouter>{children}</BrowserRouter>
  : <MemoryRouter initialEntries={[`/${window.location.search}`]}>{children}</MemoryRouter>

const Fixture = () => {
  // The App begins with the access of this tab and the last role, too.
  const [role, setRole] = useState<Role | null>(() => localStorage.getItem('skillpilot_role') as Role | null)
  const [skillpilotId, setSkillpilotId] = useState(() => readActiveSkillpilotId(localStorage, sessionStorage))

  const handleRoleChange = (nextRole: Role | null) => {
    if (nextRole) {
      const probe = window.__sessionSetupRoleProbe ?? []
      probe.push(nextRole)
      window.__sessionSetupRoleProbe = probe
    }
    setRole(nextRole)
  }

  return (
    <FixtureRouter>
      <LanguageProvider>
        <ThemeProvider>
          <SessionSetup
            role={role}
            setRole={handleRoleChange}
            skillpilotId={skillpilotId}
            setSkillpilotId={setSkillpilotId}
            onStart={(id, landscapeId, startRole) => {
              const probe = window.__sessionSetupStartProbe ?? []
              probe.push({ id, landscapeId, role: startRole })
              window.__sessionSetupStartProbe = probe
            }}
          />
        </ThemeProvider>
      </LanguageProvider>
    </FixtureRouter>
  )
}

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('missing fixture root')

const fixtureMode = new URLSearchParams(window.location.search).get('fixture')
if (fixtureMode === 'trainer-app-entry' || fixtureMode === 'trainer-direct-entry') {
  window.history.replaceState({}, '', fixtureMode === 'trainer-direct-entry' ? '/trainer' : '/')
  createRoot(rootElement).render(
    <BrowserRouter>
      <LanguageProvider>
        <ThemeProvider>
          <StrictMode>
            <App />
          </StrictMode>
        </ThemeProvider>
      </LanguageProvider>
    </BrowserRouter>,
  )
} else {
  createRoot(rootElement).render(
    <StrictMode>
      <Fixture />
    </StrictMode>,
  )
}
