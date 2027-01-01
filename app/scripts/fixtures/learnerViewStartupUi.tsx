/* eslint-disable react-refresh/only-export-components */
import React, { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, useLocation } from 'react-router-dom'

import '../../src/index.css'
import { SessionSetup } from '../../src/components/SessionSetup'
import { LanguageProvider } from '../../src/contexts/LanguageContext'
import { ThemeProvider } from '../../src/contexts/ThemeContext'
import type { UiGoal } from '../../src/goalTypes'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../../src/utils/curriculumDisplay'
import { LearnerView } from '../../src/views/LearnerView'

// Exercise the real SSE hook without opening a production connection. Only the
// local browser test dispatches these fixture events; close removes old scopes.
class ControlledEventSource extends EventTarget {
  readonly readyState = 1
  readonly url: string
  onopen = null
  onerror = null
  onmessage: ((event: MessageEvent) => void) | null = null
  private readonly receive = (event: Event) => {
    const detail = (event as CustomEvent).detail as { learnerId: string; type: string; nodeId?: string }
    if (this.url.endsWith(`/${detail.learnerId}`)) {
      this.onmessage?.(new MessageEvent('message', { data: JSON.stringify(detail) }))
    }
  }

  constructor(url: string | URL) {
    super()
    this.url = String(url)
    window.addEventListener('learner-startup-fixture-sse', this.receive)
  }

  close() { window.removeEventListener('learner-startup-fixture-sse', this.receive) }
}
Object.defineProperty(window, 'EventSource', { configurable: true, value: ControlledEventSource })

const mathId = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
const physicsId = 'e6f2b9c1-7a3d-4e8f-9c2b-6d1e0f4a9b52'
const goal = (id: string, landscapeId: string, title: string, phase: string, children: string[] = []): UiGoal => ({
  id, landscapeId, title, phase,
  description: `Die lernende Person kann ${title.toLowerCase()}.`,
  themenfeld: '', area: 'Test', level: 1, core: true, weight: 1,
  tags: [], leitideen: [], kompetenzen: [], sourceRef: '', requires: [],
  contains: children, examples: [], type: children.length ? 'cluster' : 'atomic', nodeKind: 'tutor',
})
const mathRoot = goal('math-root', mathId, 'Mathematik', 'GLOBAL', ['math-subject-scope'])
const physicsRoot = goal('physics-root', physicsId, 'Physik', 'GLOBAL', ['physics-subject-scope'])
mathRoot.tags = ['root']
physicsRoot.tags = ['root']
// These saved composition scopes reproduce the duplicate subject headings from
// production. They must remain addressable even when their extra row is hidden.
const subjectScope = (id: string, landscapeId: string, title: string, children: string[]) => ({
  ...goal(id, landscapeId, title, 'GLOBAL', children),
  tags: ['synthetic:program-unit'],
  extendedData: { syntheticStructureKind: 'compositionView' },
})
const fixtureParams = new URLSearchParams(window.location.search)
const completionTreeFixture = fixtureParams.get('completionTree') === '1'
const fixtureEntryGoalId = fixtureParams.get('entryGoal') ?? 'math-upper'
const mathUpper = goal('math-upper', mathId, 'Ableitungen für Wachstumsmodelle deuten', 'SekII')
const physicsUpper = goal('physics-upper', physicsId, 'Elektrische Felder untersuchen', 'SekII')
const allGoals = new Map([
  mathRoot, physicsRoot,
  subjectScope('math-subject-scope', mathId, 'Mathematik', ['math-sek-i', 'math-sek-ii']),
  subjectScope('physics-subject-scope', physicsId, 'Physik', ['physics-sek-i', 'physics-sek-ii']),
  goal('math-sek-i', mathId, 'Sekundarstufe I', 'SekI', ['math-lower']),
  goal('math-sek-ii', mathId, 'Sekundarstufe II', 'SekII', [mathUpper.id, ...(completionTreeFixture ? ['math-exam'] : [])]),
  goal('physics-sek-i', physicsId, 'Sekundarstufe I', 'SekI', ['physics-lower']),
  goal('physics-sek-ii', physicsId, 'Sekundarstufe II', 'SekII', [physicsUpper.id]),
  goal('math-lower', mathId, 'Lineare Gleichungen lösen', 'SekI'),
  goal('physics-lower', physicsId, 'Kräfte und Bewegung erklären', 'SekI'),
  mathUpper, physicsUpper,
  ...(completionTreeFixture ? [goal('math-exam', mathId, 'Skalarprodukt prüfen', 'SekII')] : []),
].map((entry) => [entry.id, entry]))
const rootGoals = [mathRoot, physicsRoot]
const landscapes = [{ landscapeId: mathId, title: 'Mathematik' }, { landscapeId: physicsId, title: 'Physik' }]
const initialMastery: Record<string, number> = completionTreeFixture && fixtureParams.get('examMastered') !== '0'
  ? { 'math-exam': 1 } : {}
const fixtureRootLandscapeId = new URLSearchParams(window.location.search).get('root') === 'legacy'
  ? 'legacy-school-root'
  : CANONICAL_GYMNASIUM_ROOT_ID

const Fixture = () => {
  const location = useLocation()
  const [role, setRole] = useState<'learner' | 'trainer' | 'explorer' | null>('learner')
  const [learnerId, setLearnerId] = useState('fixture-learner-a')
  const [currentGoal, setCurrentGoal] = useState(allGoals.get(fixtureEntryGoalId) ?? mathUpper)
  const [mastery, setMastery] = useState(initialMastery)
  // This fixture models refreshed authoritative mastery separately from the
  // completion overlay. Tooltip interactions never dispatch this event.
  useEffect(() => {
    const update = (event: Event) => {
      const { goalId, value } = (event as CustomEvent<{ goalId: string; value: number }>).detail
      if (allGoals.has(goalId) && (value === 0 || value === 1)) {
        setMastery(previous => ({ ...previous, [goalId]: value }))
      }
    }
    window.addEventListener('learner-startup-fixture-mastery', update)
    return () => window.removeEventListener('learner-startup-fixture-mastery', update)
  }, [])
  const getMastery = useCallback((id: string) => mastery[id] ?? 0, [mastery])
  const selectGoal = useCallback((id: string) => {
    const selected = allGoals.get(id)
    if (selected) setCurrentGoal(selected)
  }, [])
  const selectInLandscape = useCallback((_landscape: string, id: string) => selectGoal(id), [selectGoal])
  if (location.pathname === '/') {
    return <SessionSetup role={role} setRole={setRole} skillpilotId={learnerId} setSkillpilotId={setLearnerId} onStart={() => undefined} />
  }
  return (
    <div className="flex h-full flex-col" data-fixture-selected-goal={currentGoal.id}>
      <button type="button" data-testid="fixture-switch-learner" onClick={() => {
        setLearnerId('fixture-learner-b')
        setCurrentGoal(physicsUpper)
      }}>Test: anderen Lernenden öffnen</button>
      <div className="min-h-0 flex-1">
        <LearnerView
          rootGoals={rootGoals}
          goalIndexAll={allGoals}
          getMastery={getMastery}
          currentGoal={currentGoal}
          onSelectGoal={selectGoal}
          onSelectGoalInLandscape={selectInLandscape}
          routeGoalId={currentGoal.id}
          skillpilotId={learnerId}
          landscapeId={CANONICAL_GYMNASIUM_ROOT_ID}
          rootLandscapeId={fixtureRootLandscapeId}
          currentLandscapeHasMatchedCompositionView
          availableLandscapes={landscapes}
        />
      </div>
    </div>
  )
}

const element = document.getElementById('root')
if (!element) throw new Error('missing fixture root')
const cockpitParams = new URLSearchParams()
if (fixtureParams.get('completionShortcuts') === '1') cockpitParams.set('completionShortcuts', '1')
if (fixtureParams.get('coach') === 'chatgpt-mobile-test') cockpitParams.set('coach', 'chatgpt-mobile-test')
// Production mount semantics: StrictMode's development-only effect replay is
// deliberately not counted as an independent duplicate fetch here.
createRoot(element).render(
  <MemoryRouter initialEntries={[`/learner/${fixtureEntryGoalId}${cockpitParams.size ? '?' + cockpitParams : ''}`]}>
    <LanguageProvider><ThemeProvider><Fixture /></ThemeProvider></LanguageProvider>
  </MemoryRouter>,
)
