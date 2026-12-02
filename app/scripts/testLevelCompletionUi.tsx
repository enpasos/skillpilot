import assert from 'node:assert/strict'
import { ReactFlowProvider } from '@xyflow/react'
import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import { renderToStaticMarkup } from 'react-dom/server'
import { LevelCompletionCard } from '../src/components/LevelCompletionCard'
import { UnitAssessmentEntry } from '../src/components/UnitAssessmentEntry'
import { requiresCompletionExitConfirmation, type LevelCompletion } from '../src/utils/levelCompletionApi'
import { TreeCompletionProgressBar } from '../src/components/TreeCompletionProgressBar'
import type { TreeCompletionProgress } from '../src/utils/treeCompletionProgress'
import { CompletionWaiverIcon } from '../src/components/CompletionWaiverIcon'
import { resolveMarkState } from '../src/components/goalKindMarks'
import { MapNode } from '../src/components/learningUnitMap/MapNode'
import type { LearningEntryProgress, LearningMapEntry } from '../src/components/learningUnitMap/types'
import { CompetenceTree } from '../src/components/CompetenceTree'
import { LanguageProvider } from '../src/contexts/LanguageContext'
import type { UiGoal } from '../src/goalTypes'

const completed: LevelCompletion = {
  calculationStatus: 'valid', contextRef: 'context', profileId: 'profile', profileRevision: '1',
  curriculumGeneration: 'generation', learnerRevision: 4, title: { de: 'Skalarprodukt', en: 'Dot product' },
  complete: true, masteredTargetCount: 1, waivedTargetCount: 1, pendingTargetCount: 0, targetCount: 2,
  masteredAssessmentCount: 1, requiredAssessmentCount: 1, waivedTargetGoalIds: ['A'],
  assessments: [{ goalId: 'Q', title: { de: 'Prüfung', en: 'Assessment' }, mastered: true, startAvailable: false }],
  profileOptions: [], directAssessmentRunning: false, actions: [
    { action: 'pauseProfile', title: { de: 'Für heute beenden', en: 'Finish for today' } },
    { action: 'leaveProfile', title: { de: 'Zur regulären Lernansicht', en: 'Return to regular learning' } },
  ],
}
const render = (completion: LevelCompletion, extra: { stale?: boolean; language?: string; learningPlanPaused?: boolean; titleForGoal?: (id: string) => string | undefined; discoveryOpenRequest?: string } = {}) => renderToStaticMarkup(
  <MemoryRouter><LevelCompletionCard completion={completion} language="de" onAction={() => undefined} onRetry={() => undefined} {...extra} /></MemoryRouter>,
)
const done = render(completed, { learningPlanPaused: true })
assert.match(done, /Lernabschnitt abgeschlossen/u)
assert.match(done, /1 von 2 Lernzielen geschafft/u)
assert.match(done, /Für diesen Abschnitt ist 1 Lernziel nicht mehr erforderlich\./u)
assert.doesNotMatch(done, /2 von 2 Lernzielen geschafft/u)
assert.match(done, /Lernplan ist pausiert/u)
assert.doesNotMatch(done, /Für heute beenden/u, 'legacy actions never offer a button for leaving for today')
assert.match(done, /Zur regulären Lernansicht/u, 'the explicit route change stays available')
assert.match(done, /aria-labelledby=/u)
assert.doesNotMatch(done, /type="range"|completionProfile=/u)
const explained = render({ ...completed, waiverDetails: [{ goalId: 'A', title: { de: 'Projektion veranschaulichen' },
  ruleId: 'internal-static-rule', assessments: [{ goalId: 'Q', title: { de: 'Projektion erklären' } }], assessmentCount: 1 }] })
assert.match(explained, /Welche Nachweise zählen und welche Vorbereitung entfällt/u)
assert.match(explained, /Projektion veranschaulichen/u)
assert.match(explained, /Projektion erklären/u)
assert.doesNotMatch(explained, /internal-static-rule/u, 'the static reference does not become product jargon')
const creditOutsideUnit = { ...completed, profileId: 'automatic:personal-curriculum', planningCreditGoalIds: ['A'],
  waiverDetails: [{ goalId: 'A', title: { de: 'Modell wählen' }, ruleId: 'versioned_unit_assessment:r1',
    assessments: [{ goalId: 'Q', title: { de: 'Wurf modellieren' } }], assessmentCount: 1 }] }
assert.match(render(creditOutsideUnit), /Bestandene Prüfungen decken 1 Lernziel für deinen Lernplan ab/u)
const activeCredit = render({ ...creditOutsideUnit, navigationIntent: 'required' })
assert.match(activeCredit, /Wurf modellieren/u)
assert.match(activeCredit, /Dein Lernplan kann dieses Ziel als Voraussetzung nutzen/u)
assert.doesNotMatch(activeCredit, /Keine verbleibende Arbeit benötigt dieses Ziel/u)

assert.match(done, /Erforderliche Prüfungen: 1 von 1 geschafft/u)
assert.match(render(completed, { language: 'en' }), /Learning section completed\./u)
assert.match(render(completed, { language: 'en' }), /1 of 1 required assessment passed\./u)
assert.doesNotMatch(render(completed, { language: 'en' }), /Finish for today/u)
assert.match(render(completed, { language: 'en' }), /Return to regular learning/u)
for (const navigationIntent of ['required', 'paused'] as const) {
  for (const language of ['de', 'en']) {
    const legacy = render({ ...completed, navigationIntent }, { language })
    assert.doesNotMatch(legacy, /Für heute beenden|Finish for today/u,
      'old active and paused responses remain readable without the retired action')
    assert.match(legacy, language === 'de' ? /Lernabschnitt abgeschlossen/u : /Learning section completed/u)
  }
}

for (const [total, passed, complete, de, en] of [
  [0, 0, true, 'In diesem Abschnitt gibt es keine Prüfungen.', 'There are no assessments in this section.'],
  [1, 1, true, '1 von 1 Prüfung in diesem Abschnitt bestanden.', '1 of 1 assessment in this section passed.'],
  [5, 0, false, '0 von 5 Prüfungen in diesem Abschnitt bestanden.', '0 of 5 assessments in this section passed.'],
  [5, 5, false, '5 von 5 Prüfungen in diesem Abschnitt bestanden.', '5 of 5 assessments in this section passed.'],
] as const) {
  const pending = complete ? 0 : total - passed + 1
  const automatic: LevelCompletion = {
    ...completed, profileId: 'automatic:section', navigationIntent: 'required', complete,
    targetCount: passed + pending + 1, masteredTargetCount: passed, pendingTargetCount: pending,
    requiredAssessmentCount: total, masteredAssessmentCount: passed,
    assessments: Array.from({ length: total }, (_, index) => ({
      goalId: 'Q' + index, title: { de: 'Prüfung ' + index }, mastered: index < passed, startAvailable: index >= passed,
    })),
  }
  const german = render(automatic)
  const english = render(automatic, { language: 'en' })
  assert.ok(german.includes(de))
  assert.ok(english.includes(en))
  assert.equal(german.includes('Lernweg abgeschlossen.'), complete)
  assert.equal(english.includes('Learning route completed.'), complete)
  const overview = { ...automatic, navigationIntent: undefined }
  assert.equal(render(overview).includes('Lernabschnitt abgeschlossen.'), complete)
  assert.equal(render(overview, { language: 'en' }).includes('Learning section completed.'), complete)
  assert.doesNotMatch(render(overview, { stale: true }), /Lernabschnitt abgeschlossen/u)
}

const open: LevelCompletion = {
  ...completed, complete: false, masteredTargetCount: 0, waivedTargetCount: 0, pendingTargetCount: 2,
  masteredAssessmentCount: 0, waivedTargetGoalIds: [],
  assessments: [{ goalId: 'Q', title: { de: 'Prüfung', en: 'Assessment' }, mastered: false, startAvailable: true }],
}
const unitParts = ['A', 'B', 'C', 'D'].map(goalId => ({ goalId, title: { de: 'Teil ' + goalId, en: 'Part ' + goalId }, passed: goalId !== 'D' }))
const currentUnit: LevelCompletion = {
  ...open, profileId: 'automatic:math-sek-ii', navigationIntent: 'required',
  assessments: unitParts.map(part => ({ ...part, mastered: part.passed, startAvailable: !part.passed })),
  unitAssessment: { sectionGoalId: 'math-sek-ii', revision: 'reviewed', passed: false, parts: unitParts, planningCreditGoalIds: ['model'], individuallyOpenGoalIds: ['model', 'fall'] },
}
const closedUnit = render(currentUnit)
assert.match(closedUnit, /Direkt zur Prüfung/u)
assert.doesNotMatch(closedUnit, /unit-assessment-options|unit-assessment-summary|Teil [A-D]|3 von 4|Lernplan|Unterstützung/u)
assert.equal((closedUnit.match(/<button /gu) ?? []).length, 1, 'the unopened alternative is a single decision')
const renderUnit = (completion: LevelCompletion, extra: Parameters<typeof render>[1] = {}) => render(completion, { discoveryOpenRequest: 'explicit-assessment-choice', ...extra })
const unit = renderUnit(currentUnit, { titleForGoal: id => ({ model: 'Bewegung modellieren', fall: 'Freier Fall' })[id] })
assert.match(unit, /3 von 4 Teilen bestanden/u)
assert.equal((unit.match(/Beleg vorhanden/gu) ?? []).length, 3)
assert.equal((unit.match(/unit-assessment-direct-evidence/gu) ?? []).length, 3)
assert.equal((unit.match(/unit-assessment-credited-evidence/gu) ?? []).length, 0,
  'the optional assessment chooser contains no planning-goal lists')
assert.equal((unit.match(/completionGoal=D/gu) ?? []).length, 1)
assert.doesNotMatch(unit, /Für deinen Lernplan angerechnet|Einzeln noch nachzuweisen|Bewegung modellieren|Freier Fall/u)
assert.doesNotMatch(renderUnit(currentUnit, { stale: true }), /completionGoal=/u)
const changedUnit = { ...currentUnit, unitAssessment: { ...currentUnit.unitAssessment!,
  parts: unitParts.map(part => ({ ...part, materialCurrent: part.passed })) } }
assert.match(renderUnit(changedUnit), /Diese Prüfungsfassung ist nicht verfügbar/u)
assert.doesNotMatch(renderUnit(changedUnit), /completionGoal=D/u)
const passedParts = unitParts.map(part => ({ ...part, passed: true }))
const otherExam = { goalId: 'Q5', title: { de: 'Waagerechter Wurf', en: 'Horizontal throw' }, voluntary: true, mastered: false, startAvailable: true }
const unitPassed = { ...currentUnit, targetCount: 5, masteredTargetCount: 4, pendingTargetCount: 1,
  requiredAssessmentCount: 4, masteredAssessmentCount: 4,
  assessments: [...passedParts.map(part => ({ goalId: part.goalId, title: part.title, mastered: true, startAvailable: false })), otherExam],
  unitAssessment: { ...currentUnit.unitAssessment!, passed: true, parts: passedParts } }
const englishUnit = renderUnit(unitPassed, { language: 'en' })
assert.match(englishUnit, /Optional assessment<\/p>/u)
assert.match(englishUnit, /completionGoal=Q5/u)
assert.match(renderUnit(unitPassed), /Freiwillige Zusatzprüfung<\/p>/u)
assert.match(englishUnit, /Unit assessment passed/u)
assert.match(englishUnit, /4 of 4 parts passed/u)
assert.doesNotMatch(englishUnit, /Still awaiting individual evidence|Credited toward your learning plan/u)
assert.doesNotMatch(englishUnit, /Learning route completed/u)
const sectionPassed = { ...unitPassed, complete: true, targetCount: 4, pendingTargetCount: 0 }
assert.match(renderUnit(sectionPassed), /Lernweg abgeschlossen\./u,
  'a valid section completion stays visible alongside the independent unit result')
assert.match(renderUnit({ ...sectionPassed, navigationIntent: undefined }, { language: 'en' }),
  /Learning section completed\./u)
const foreignProfile = renderUnit({ ...unitPassed, profileId: 'automatic:personal-curriculum',
  unitAssessment: currentUnit.unitAssessment,
  assessments: [...unitPassed.assessments, { ...otherExam, goalId: 'foreign-exam', title: { de: 'Fremde Mathematikprüfung' } }],
  profileOptions: [{ profileId: currentUnit.profileId!, title: { de: 'Diese Einheit' }, assessments: currentUnit.assessments }] })
assert.doesNotMatch(foreignProfile, /Fremde Mathematikprüfung|Waagerechter Wurf/u,
  'a different active profile never supplies the unit’s optional assessments')
assert.match(foreignProfile, /completionGoal=D/u)
const childOffer = renderToStaticMarkup(<MemoryRouter><UnitAssessmentEntry
  assessmentOffers={[{ profileId: currentUnit.profileId!, assessment: currentUnit.assessments[3] }]}
  completion={currentUnit} language="de" stale={false} busy={false} onRetry={() => undefined}
  openRequest="explicit-child-assessment" /></MemoryRouter>)
assert.match(childOffer, /completionProfile=automatic%3Amath-sek-ii[^"]*completionGoal=D/u)
assert.doesNotMatch(childOffer, /Teil [ABC]|Einheitenprüfung|von 4|Einzeln noch nachzuweisen/u,
  'an authored single assessment reference never inherits the parent unit’s completion contract')
assert.match(renderUnit({ ...currentUnit, directAssessmentRunning: true }), /Eine Prüfung läuft in deinem Lerncoach/u)
assert.match(renderUnit(currentUnit, { stale: true }), /Neu laden/u)
const runningUnit = render({ ...currentUnit, directAssessmentRunning: true, actions: [
  { action: 'retryAssessment', goalId: 'D', title: { de: 'Prüfung erneut versuchen' } },
  { action: 'endAssessment', title: { de: 'Prüfung beenden und pausieren' } },
  { action: 'leaveProfile', title: { de: 'Zur normalen Lernansicht' } },
  { action: 'includeSupport', goalId: 'math-support', intent: 'support', title: { de: 'Ungefragte Mathehilfe' } },
] })
assert.match(runningUnit, /unit-assessment-options/u, 'a running attempt is already an explicit assessment choice')
assert.match(runningUnit, /Prüfung erneut versuchen/u)
assert.match(runningUnit, /Prüfung beenden und pausieren/u)
assert.match(runningUnit, /Zur normalen Lernansicht/u)
assert.doesNotMatch(runningUnit, /Ungefragte Mathehilfe|completionGoal=/u)
for (const language of ['de', 'en']) {
  for (const passed of [0, 2, 4]) {
    const parts = unitParts.map((part, index) => ({ ...part, passed: index < passed }))
    const result = { ...currentUnit, unitAssessment: { ...currentUnit.unitAssessment!, parts, passed: passed === 4 } }
    const initial = render(result, { language })
    assert.doesNotMatch(initial, /unit-assessment-summary|unit-assessment-options|Part [A-D]|Teil [A-D]/u)
    assert.match(initial, language === 'de' ? /Direkt zur Prüfung/u : /Go directly to assessment/u)
    assert.match(renderUnit(result, { language }), new RegExp(language === 'de' ? `${passed} von 4 Teilen bestanden` : `${passed} of 4 parts passed`))
  }
}
assert.match(render(open), /Prüfung direkt versuchen/u)
assert.match(render(open), /completionProfile=profile/u)
assert.match(render(open), /Noch nicht geschafft/u)
assert.doesNotMatch(render(open, { stale: true }), /href=.*completionProfile=/u)
assert.match(render({ ...open, calculationStatus: 'unresolved', complete: undefined, profileId: undefined,
  profileOptions: [{ profileId: 'profile', title: { de: 'Skalarprodukt' }, targetCount: 2, requiredAssessmentCount: 1 }] }),
  /2 Lernziele, davon 1 erforderliche Prüfung/u, 'the learner sees the scope before choosing the completion route')
const discovery: LevelCompletion = { ...open, calculationStatus: 'notApplicable', complete: undefined, profileId: undefined,
  profileOptions: [{ profileId: 'profile', title: { de: 'Skalarprodukt', en: 'Dot product' }, targetCount: 2, requiredAssessmentCount: 1,
    assessments: [{ goalId: 'Q', title: { de: 'Prüfung', en: 'Assessment' }, mastered: false, startAvailable: true }] }] }
const automaticDiscovery = { ...discovery, profileOptions: [{ ...discovery.profileOptions[0], profileId: 'automatic:section' }] }
assert.match(render(automaticDiscovery), /2 Lernziele mit 1 Prüfung\./u)
assert.match(render(automaticDiscovery, { language: 'en' }), /2 learning goals with 1 assessment\./u)
const discoveryHtml = render(discovery)
assert.match(discoveryHtml, />Prüfungen<\/summary>/u)
assert.match(discoveryHtml, /completionProfile=profile/u, 'an unselected profile can offer its published direct assessment')
assert.doesNotMatch(discoveryHtml, /<details[^>]* open=/u, 'a disclosure does not expand without an explicit request')
assert.doesNotMatch(render(discovery, { stale: true }), /href=.*completionProfile=/u)
assert.match(render(discovery, { language: 'en' }), />Assessments<\/summary>/u)
const unavailableDiscovery = render({ ...discovery, calculationStatus: 'unavailable', notice: 'completion_mastery_unavailable' })
assert.match(unavailableDiscovery, /Dein Lernstand kann gerade nicht zuverlässig geladen werden/u)
assert.match(unavailableDiscovery, /<button[^>]*disabled=""[^>]*aria-label="Abschnitt als Lernweg wählen/u)
assert.match(unavailableDiscovery, /Neu laden/u)
assert.doesNotMatch(unavailableDiscovery, /completionProfile=/u)
assert.doesNotMatch(render({ ...discovery, profileOptions: [{ ...discovery.profileOptions[0],
  assessments: [{ ...discovery.profileOptions[0].assessments![0], mastered: true, startAvailable: false }] }] }), /completionProfile=/u)
assert.match(render(open, { stale: true }), /aria-disabled="true"/u)
assert.match(render(open, { language: 'en' }), /Not yet achieved/u)

const unavailable: LevelCompletion = { ...open, calculationStatus: 'unavailable', complete: undefined, notice: 'completion_mastery_unavailable' }
assert.match(render(unavailable), /kann gerade nicht berechnet werden/u)
assert.doesNotMatch(render(unavailable), /completion_mastery_unavailable|0 von 2/u)
assert.doesNotMatch(render({ ...unavailable, notice: 'backend-secret' }), /backend-secret/u)
assert.match(render({ ...open, assessments: [{ ...open.assessments[0], startAvailable: false, unavailableReason: 'assessment_task_unavailable' }] }), /kann gerade nicht gestartet werden/u)

const running = { ...open, directAssessmentRunning: true }
assert.equal(requiresCompletionExitConfirmation(running, { action: 'leaveProfile' }), true)
assert.equal(requiresCompletionExitConfirmation(running, { action: 'learnGoal', goalId: 'A' }), true)
assert.equal(requiresCompletionExitConfirmation(running, { action: 'endAssessment' }), false)
assert.equal(requiresCompletionExitConfirmation(open, { action: 'leaveProfile' }), false)
assert.doesNotMatch(render(running), /completionProfile=/u)
const treeProgress: TreeCompletionProgress = {
  totalCount: 3, explicitCount: 1, implicitCount: 2, openCount: 0,
  totalWeight: 3, explicitWeight: 1, implicitWeight: 2, openWeight: 0,
  explicitRatio: 1 / 3, implicitRatio: 2 / 3,
}
const renderProgress = (progress: TreeCompletionProgress, language: 'de' | 'en' = 'de') => renderToStaticMarkup(
  <TreeCompletionProgressBar progress={progress} title="Lineare Gleichungen" language={language}
    sectionTitle={{ de: 'Sekundarstufe I', en: 'Lower secondary' }} />,
)
const treeHtml = renderProgress(treeProgress)
assert.match(treeHtml, /3 von 3 Lernzielen mit Nachweis/u)
assert.match(treeHtml, /1 direkt nachgewiesen\. 2 fachlich angerechnet\. 0 offen/u)
assert.match(treeHtml, /Gewichteter Anteil mit Nachweis: 100 %/u)
assert.match(treeHtml, /Geltungsbereich: Sekundarstufe I/u)
assert.match(treeHtml, /<button[^>]*type="button"[^>]*aria-label=/u)
assert.doesNotMatch(treeHtml, /100% Mastery|role="progressbar"/u)
const englishTreeHtml = renderProgress(treeProgress, 'en')
assert.match(englishTreeHtml, /3 of 3 learning goals with evidence/u)
assert.match(englishTreeHtml, /1 directly demonstrated\. 2 credited through assessment\. 0 open/u)
assert.match(englishTreeHtml, /Weighted share with evidence: 100%/u)
const weightedTreeHtml = renderProgress({
  totalCount: 2, explicitCount: 1, implicitCount: 0, openCount: 1,
  totalWeight: 4, explicitWeight: 3, implicitWeight: 0, openWeight: 1,
  explicitRatio: 0.75, implicitRatio: 0,
})
assert.match(weightedTreeHtml, /1 von 2 Lernzielen mit Nachweis/u)
assert.match(weightedTreeHtml, /Gewichteter Anteil mit Nachweis: 75 %/u)
assert.doesNotMatch(weightedTreeHtml, /Geltungsbereich/u)
assert.match(renderProgress({
  totalCount: 2, explicitCount: 1, implicitCount: 0, openCount: 1,
  totalWeight: 100000, explicitWeight: 99999, implicitWeight: 0, openWeight: 1,
  explicitRatio: 0.99999, implicitRatio: 0,
}), /Gewichteter Anteil mit Nachweis: 99,9 %/u, 'A small open weight must not be announced as fully completed')
const partlyOpen = renderProgress({ totalCount: 2, explicitCount: 1, implicitCount: 0, openCount: 1,
  totalWeight: 2, explicitWeight: 1, implicitWeight: 0, openWeight: 1, explicitRatio: 0.5, implicitRatio: 0 })
assert.match(partlyOpen, /1 von 2 Lernzielen mit Nachweis/u)
assert.match(partlyOpen, /1 direkt nachgewiesen\. 0 fachlich angerechnet\. 1 offen/u)
assert.match(partlyOpen, /Gewichteter Anteil mit Nachweis: 50 %/u)
assert.match(partlyOpen, /completion-tree-progress-implicit[^>]*width:0%/u)
const emptyTreeHtml = renderProgress({
  totalCount: 0, explicitCount: 0, implicitCount: 0, openCount: 0,
  totalWeight: 0, explicitWeight: 0, implicitWeight: 0, openWeight: 0,
  explicitRatio: 0, implicitRatio: 0,
})
assert.match(emptyTreeHtml, /Keine Lernziele in dieser Ansicht/u)
assert.doesNotMatch(emptyTreeHtml, /100 %|NaN|Infinity/u)

const learningEntry: LearningMapEntry = { id: 'goal', title: 'Ziel', description: '', kind: 'goal', requires: [], position: { x: 0, y: 0 } }
const renderMapRow = (progress: LearningEntryProgress, childCount = 0, activeLearningGoal = false, entry = learningEntry) => renderToStaticMarkup(
  <ReactFlowProvider>
    <MapNode id={entry.id} type="learningUnit" data={{ entry, language: 'de', childCount, progress, activeLearningGoal,
      ports: [], active: false, related: false, muted: false, onSelect() {}, onOpen() {} }}
      zIndex={0} dragging={false} selected={false} selectable={false} draggable={false} deletable={false}
      isConnectable={false} positionAbsoluteX={0} positionAbsoluteY={0} />
  </ReactFlowProvider>,
)
const directRow = renderMapRow({ total: 1, explicit: 1, implicit: 0 })
assert.match(directRow, /learning-map-direct-evidence/u)
assert.match(directRow, /aria-description="Direkt nachgewiesen"/u)
const creditedRow = renderMapRow({ total: 1, explicit: 0, implicit: 1 })
assert.match(creditedRow, /learning-map-credited-evidence/u)
assert.match(creditedRow, /aria-description="Fachlich angerechnet"/u)
// The glyph keeps the kind and the state is a corner badge: a filled disc for own evidence, an open ring with the
// same check for credit. The credited name is the same on every surface.
assert.match(directRow, /data-mark-state="own"[^]*class="lucide lucide-target"[^]*r="7.4" fill="currentColor"[^]*class="lucide lucide-check"/u)
assert.match(creditedRow, /data-mark-state="credited"[^]*class="lucide lucide-target"[^]*r="6.6" fill="none"[^]*class="lucide lucide-check"/u)
assert.match(creditedRow, /role="img" aria-label="Fachziel, fachlich angerechnet"/u)
const openRow = renderMapRow({ total: 1, explicit: 0, implicit: 0 })
assert.match(openRow, /aria-description="Noch offen"/u)
assert.match(openRow, /lucide-target/u)
assert.doesNotMatch(openRow, /lucide-check|lucide-send|data-mark-pie/u, 'an open goal has no badge')
assert.doesNotMatch(openRow, /#ef4444|red-/u, 'open is the quiet ink, never red')
assert.doesNotMatch(openRow, /learning-map-(?:credited-evidence|direct-evidence|not-required)/u)
const activeRow = renderMapRow({ total: 1, explicit: 0, implicit: 0 }, 0, true)
assert.match(activeRow, /aria-description="Aktives Lernziel"/u)
assert.match(activeRow, /lucide-target[^]*lucide-send/u, 'the active badge never replaces the glyph')
// The active badge wins over evidence; the name carries both.
const activeDone = renderMapRow({ total: 1, explicit: 1, implicit: 0 }, 0, true)
assert.match(activeDone, /data-mark-state="active"[^]*aria-label="Fachziel, aktiv, direkt nachgewiesen"[^]*lucide-send/u)
assert.match(activeDone, /learning-map-direct-evidence/u, 'the evidence hook follows the result, not the badge')
const clusterRow = renderMapRow({ total: 17, explicit: 4, implicit: 2, sectionTitle: 'E.1' }, 17, false, { ...learningEntry, kind: 'unit' })
assert.match(clusterRow, /6\/17 mit Nachweis/u)
assert.match(clusterRow, /aria-description="4 direkt nachgewiesen, 2 fachlich angerechnet, 11 offen\. Geltungsbereich: E\.1"/u)
assert.doesNotMatch(clusterRow, /learning-map-(?:credited|direct)-evidence/u, 'a cluster reports descendant results without assigning itself proof')
assert.match(clusterRow, /data-mark-badge="pie"[^>]*role="img" aria-label="Lerneinheit, 6 von 17 mit Nachweis: 4 direkt nachgewiesen, 2 fachlich angerechnet, 11 offen"[^]*lucide-layers/u,
  'a unit shows its share with a pie badge')
const completeUnit = renderMapRow({ total: 6, explicit: 4, implicit: 2 }, 6, false, { ...learningEntry, kind: 'unit' })
assert.match(completeUnit, /aria-label="Lerneinheit, abgeschlossen: teils fachlich angerechnet"/u)
// The mark of an open box shows what is to be done there and names kind and state; the meta line drops only "Fachziel".
const kindMarks = [['goal', 'target', 'Fachziel'], ['motivation', 'signpost', 'Einstieg'], ['assessment', 'clipboard-list', 'Prüfung'],
  ['memory', 'gallery-vertical-end', 'Lernkarten']] as const
for (const [kind, icon, label] of kindMarks) {
  const entry = { ...learningEntry, kind }
  const open = renderMapRow({ total: 1, explicit: 0, implicit: 0 }, 0, false, entry)
  assert.match(open, new RegExp(`class="lucide lucide-${icon}"`, 'u'), `an open ${kind} box shows its kind`)
  assert.match(open, new RegExp(`role="img" aria-label="${label}, noch offen"`, 'u'))
  const meta = /class="lum-node-meta"[^>]*>([^<]*)</u.exec(open)?.[1]
  assert.equal(meta, kind === 'goal' ? '' : label, `the meta line of a ${kind} box`)
  assert.match(renderMapRow({ total: 1, explicit: 0, implicit: 0 }, 0, true, entry), new RegExp(`aria-label="${label}, aktiv"[^]*lucide-${icon}[^]*lucide-send`, 'u'))
  assert.match(renderMapRow({ total: 1, explicit: 1, implicit: 0 }, 0, false, entry), new RegExp(`aria-label="${label}, direkt nachgewiesen"[^]*lucide-${icon}[^]*lucide-check`, 'u'))
}
for (const reason of ['assessment', 'no_remaining_demand', 'preparation_waived'] as const) {
  const html = renderToStaticMarkup(<CompletionWaiverIcon waiver={{ reason, sectionTitle: { de: 'Physik' }, assessments: [] }} language="de"
    mark={resolveMarkState({ kind: 'goal', language: 'de', evidence: { explicit: false, credited: true } })} />)
  assert.ok(!html.includes('lucide-shield-check'))
  assert.equal(html.includes('lucide-check'), reason === 'assessment')
  if (reason !== 'assessment') assert.equal(html, '', 'Planning exemptions do not render a status icon')
}

const savedStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
try {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => 'de' } })
  const atom: UiGoal = {
    id: 'atom', title: 'Lernziel', description: '', phase: 'GLOBAL', themenfeld: '', area: '', level: 1,
    core: true, weight: 1, leitideen: [], kompetenzen: [], sourceRef: '', requires: [], contains: [], examples: [],
  }
  const cluster: UiGoal = { ...atom, id: 'cluster', title: 'Abschnitt', contains: ['atom'], type: 'cluster' }
  const passingAtom = renderToStaticMarkup(<LanguageProvider><CompetenceTree
    rootGoals={[atom]} allGoals={new Map([[atom.id, atom]])} getMastery={() => 0.9}
    plannedGoals={new Set()} onTogglePlan={() => undefined} onSelect={() => undefined} selectedId="" audience="learner"
  /></LanguageProvider>)
  assert.match(passingAtom, /data-testid="completion-tree-direct-evidence"[^>]*data-mark-state="own"[^>]*aria-label="Fachziel, direkt nachgewiesen"[^>]*color:var\(--mark-own/u,
    'The learner sees the green check badge from the actual passing threshold onwards')
  const trainerTree = renderToStaticMarkup(<LanguageProvider><CompetenceTree
    rootGoals={[cluster]} allGoals={new Map([[cluster.id, cluster], [atom.id, atom]])}
    getMastery={() => 0.5} plannedGoals={new Set()} onTogglePlan={() => undefined}
    onSelect={() => undefined} selectedId="" audience="trainer"
    completionWaivers={new Map([['atom', { reason: 'no_remaining_demand', sectionTitle: { de: 'Abschnitt' }, assessments: [] }]])}
  /></LanguageProvider>)
  assert.match(trainerTree, /width:50%/u, 'Trainer averages retain fractional progress')
  assert.doesNotMatch(trainerTree, /completion-tree-progress|completion-tree-waiver/u,
    'Learner completion overlays must never reinterpret trainer averages')
  assert.doesNotMatch(trainerTree, /data-mark-pie|aria-label="Bereich,/u, 'a trainer section keeps its averaged bar without a learner mark')
  // A learner's section carries the unit glyph with its state; the focus shows on the rows, never as a red mark.
  const learnerTree = renderToStaticMarkup(<LanguageProvider><CompetenceTree
    rootGoals={[cluster]} allGoals={new Map([[cluster.id, cluster], [atom.id, atom]])}
    getMastery={() => 0} plannedGoals={new Set(['cluster'])} onTogglePlan={() => undefined}
    onSelect={() => undefined} selectedId="" audience="learner"
  /></LanguageProvider>)
  assert.match(learnerTree, /role="img" aria-label="Bereich, noch offen"[^]*class="lucide lucide-layers"/u)
  // The focus region by intensity alone (Product Owner, 1 December 2026, variant C): no sky line at the rows.
  assert.doesNotMatch(learnerTree, /tree-row-in-focus/u, 'the sky row line is gone')
  assert.equal(learnerTree.match(/data-focus-region="inside"/gu)?.length, 2, 'the focused section and its goal lie inside the focus')
  assert.equal(learnerTree.match(/focus-title-inside/gu)?.length, 2, 'inside the focus the titles are strong')
  assert.doesNotMatch(learnerTree, /text-red-|#ef4444/u, 'the focus is never red')
  // Inside strong, outside pale glyph and regular gray title; a row above the focus looks as without a focus.
  const other: UiGoal = { ...atom, id: 'other', title: 'Anderes Lernziel' }
  const stage: UiGoal = { ...atom, id: 'stage', title: 'Stufe', contains: ['cluster', 'other'], type: 'cluster' }
  const regionTree = renderToStaticMarkup(<LanguageProvider><CompetenceTree
    rootGoals={[stage]} allGoals={new Map([stage, cluster, atom, other].map(goal => [goal.id, goal]))}
    getMastery={id => id === 'atom' || id === 'other' ? 1 : 0} plannedGoals={new Set(['cluster'])} onTogglePlan={() => undefined}
    onSelect={() => undefined} selectedId="" audience="learner" structureMode="content"
  /></LanguageProvider>)
  const row = (id: string) => new RegExp(`<div data-goal-id="${id}"(?: data-focus-region="(\\w+)")?[^]*?(?=<div data-goal-id=|$)`, 'u').exec(regionTree)
  assert.equal(row('stage')?.[1], undefined, 'the stage above the focus has no region')
  assert.doesNotMatch(row('stage')![0].split('<div data-goal-id="cluster"')[0], /focus-title-|data-mark-region|aria-description/u)
  assert.equal(row('cluster')?.[1], 'inside')
  assert.equal(row('atom')?.[1], 'inside')
  assert.match(row('atom')![0], /data-mark-state="own"[^>]*data-mark-region="inside"[^>]*aria-description="Im Lernfokus"/u)
  assert.match(row('atom')![0], /focus-title-inside/u, 'a passed goal inside the focus keeps a strong title, no gray')
  assert.doesNotMatch(row('atom')![0], /text-slate-500/u)
  assert.equal(row('other')?.[1], 'outside')
  assert.match(row('other')![0], /data-mark-state="own"[^>]*data-mark-region="outside"[^>]*aria-description="Außerhalb des Lernfokus"[^>]*color:var\(--mark-own/u,
    'outside, the badge keeps its state colour and the region is described')
  assert.match(row('other')![0], /data-mark-glyph="dim" style="color:var\(--mark-dim, #76869c\)"/u, 'outside, the glyph is pale')
  assert.match(row('other')![0], /focus-title-outside/u)
  const passedSection = renderToStaticMarkup(<LanguageProvider><CompetenceTree
    rootGoals={[cluster]} allGoals={new Map([[cluster.id, cluster], [atom.id, atom]])}
    getMastery={() => 1} plannedGoals={new Set()} onTogglePlan={() => undefined}
    onSelect={() => undefined} selectedId="" audience="learner"
  /></LanguageProvider>)
  assert.match(passedSection, /aria-label="Bereich, abgeschlossen: alle Ziele direkt nachgewiesen"/u)
  // The tree shows the same open marks; an opening is recognized by its semantic kind alone.
  const kindGoals = { goal: {}, motivation: { semanticKind: 'orientation' }, assessment: { nodeKind: 'exam' }, memory: { nodeKind: 'memory' } } as const
  for (const [kind, icon, label] of kindMarks) {
    const leaf: UiGoal = { ...atom, ...kindGoals[kind] }
    const row = renderToStaticMarkup(<LanguageProvider><CompetenceTree rootGoals={[leaf]} allGoals={new Map([[leaf.id, leaf]])}
      getMastery={() => 0} plannedGoals={new Set()} onTogglePlan={() => undefined} onSelect={() => undefined} selectedId="" audience="learner"
    /></LanguageProvider>)
    assert.match(row, new RegExp(`role="img" aria-label="${label}, noch offen"[^]*class="lucide lucide-${icon}"`, 'u'), `the tree's open ${kind} mark`)
  }
} finally {
  if (savedStorage) Object.defineProperty(globalThis, 'localStorage', savedStorage)
  else Reflect.deleteProperty(globalThis, 'localStorage')
}
console.log('Level completion UI contract tests passed.')
