import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import 'katex/dist/katex.min.css'
import './index.css'
import App from './App.tsx'
import { installModuleLoadRecovery } from './utils/moduleLoadRecovery'


import { ThemeProvider } from './contexts/ThemeContext'

import { LanguageProvider } from './contexts/LanguageContext'

const routerBase = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '')

const ReviewView = import.meta.env.MODE === 'package-consumer' ? null : lazy(() => import('./views/ReviewView'))

installModuleLoadRecovery()

// Register exactly one service worker without exposing an update prompt. New
// workers remain waiting until every tab using the current application version
// has been closed. This keeps each open tab coherent and lets the browser apply
// the update naturally on the next clean start.
registerSW({
  immediate: true,
  onRegisterError: (error) => {
    console.warn('[service-worker] Registration failed', error)
  },
})

// Handle OAuth redirect before React initializes
// When returning from OAuth, the service worker might serve a cached version of the app
// that doesn't recognize the new URL. We detect this and force a clean reload.
const params = new URLSearchParams(window.location.search)
if (params.get('auth_success')) {
  // Store a flag to prevent reload loop
  const reloadFlag = 'skillpilot_oauth_reload'
  if (!sessionStorage.getItem(reloadFlag)) {
    sessionStorage.setItem(reloadFlag, 'true')
    // Force reload bypassing cache
    window.location.reload()
  } else {
    // Clear the flag after successful reload
    sessionStorage.removeItem(reloadFlag)
    // Also clear the auth_success param from URL
    params.delete('auth_success')
    const newUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '')
    window.history.replaceState({}, '', newUrl)
  }
}

createRoot(document.getElementById('root')!).render(
  <BrowserRouter basename={routerBase}>
    <ThemeProvider>
      <StrictMode>
        <Routes>
          {ReviewView && <Route path="/review/:caseId?" element={
            <LanguageProvider defaultLanguage="en"><Suspense fallback={null}><ReviewView /></Suspense></LanguageProvider>
          } />}
          <Route path="*" element={<LanguageProvider><App /></LanguageProvider>} />
        </Routes>
      </StrictMode>
    </ThemeProvider>
  </BrowserRouter>,
)
