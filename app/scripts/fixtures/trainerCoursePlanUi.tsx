import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from '../../src/App'
import { LanguageProvider } from '../../src/contexts/LanguageContext'
import { ThemeProvider } from '../../src/contexts/ThemeContext'
import '../../src/index.css'

// Without a goal the page starts with the list of courses, with one in the planning of the active course.
const fixtureGoalId = localStorage.getItem('skillpilot_test_trainer_course_plan_goal')
window.history.replaceState(
  {},
  '',
  fixtureGoalId
    ? `/trainer/${encodeURIComponent(fixtureGoalId)}?l=trainer-course-plan-landscape&f=LK&view=plan`
    : '/trainer',
)

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('missing fixture root')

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
