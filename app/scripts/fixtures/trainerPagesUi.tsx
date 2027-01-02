/* eslint-disable react-refresh/only-export-components */
import React, { StrictMode, useCallback, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import { LanguageProvider } from '../../src/contexts/LanguageContext'
import { ThemeProvider } from '../../src/contexts/ThemeContext'
import type { LandscapeEntry } from '../../src/hooks/useLandscapes'
import { TrainerView } from '../../src/views/TrainerView'
import '../../src/index.css'

const NO_CURRICULUM: LandscapeEntry[] = [], NO_KEYS = new Map<string, string>(), REPOSITORY = { mode: 'repository' } as const

/** The teacher's pages without the rest of the app. The planning and the learning goals have tests of their own; here it is only written down that they were opened. */
function TrainerPages() {
  const [learnerId, setLearnerId] = useState(''), [opened, setOpened] = useState(''), [messages, setMessages] = useState<string[]>([])
  const notify = useCallback((_kind: string, message: string) => setMessages(before => [...before, message]), [])
  return <>
    <TrainerView landscapeEntries={NO_CURRICULUM} runtimeCatalogState={REPOSITORY} routeGoalId="" goalShortKeyMap={NO_KEYS} currentLearnerId={learnerId} onSelectLearner={setLearnerId} onNotify={notify}
      onContextChange={(landscapeId, filter, _goalId, options) => setOpened([options?.view, landscapeId, filter].join(' '))} />
    <p data-testid="opened">{opened && `${opened} ${learnerId}`}</p>
    <p data-testid="messages">{messages.join('\n')}</p>
  </>
}

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <LanguageProvider>
      <ThemeProvider>
        <StrictMode><TrainerPages /></StrictMode>
      </ThemeProvider>
    </LanguageProvider>
  </BrowserRouter>,
)
