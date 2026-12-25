import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { chromium, type Locator, type Page } from 'playwright'
import { createServer } from 'vite'
import { CURRENT_TERMS_VERSION } from '../src/utils/legalTermsVersion'
import { LEARNER_UI_REFRESH_EVENT } from '../src/utils/learnerUiEvents'
import type { SkillLandscape } from '../src/landscapeTypes'
import { nativeMapIds as id, nativeMapLandscapes, nativeMapProfile } from './fixtures/nativeLearningMapData'
import { readUnitMapMaterials } from './lib/unitLearningMaterialCatalog'

// The fixture below stands in for E.2 with one goal on the real E.2 node. The real E.2 and its children
// have their own openings and materials since the pilot integration (1 Dec 2026); they would turn that
// one-goal section into a unit, so this E.1 regression serves the E.1 materials only.
const materials = readUnitMapMaterials(fileURLToPath(new URL('../../curricula/', import.meta.url)))
  .filter(item => !item.unit.compositionNodeId.startsWith('physics-e2-'))
// The shipped E.1 parent material names no closing exam since the mixed exam "Bewegungsanalyse und
// freier Fall" was retired for all Länder (25 Nov 2026). The map still supports a unit material that
// names an exam placed on another board. This regression keeps that path covered: it adds a
// cross-topic exam of the Einführungsphase to the material that is handed to the app under test.
const parentMaterial = materials.find(item => item.unit.compositionNodeId === 'physics-e1-motion')!
assert.equal(parentMaterial.unit.assessmentGoalId, undefined, 'the shipped E.1 parent names no closing exam')
const examId = '5773ccbe-cd20-5ba0-99a5-7ccd5f42be51'
;(parentMaterial.unit as { assessmentGoalId?: string }).assessmentGoalId = examId
const memoryId = parentMaterial.unit.flashcardGoalId
assert(memoryId && examId)
const canonical = JSON.parse(await readFile(new URL('../../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json', import.meta.url), 'utf8')) as SkillLandscape
const memory = canonical.goals.find(goal => goal.id === memoryId)!
const assessment = canonical.goals.find(goal => goal.id === examId)!
const requiredAssessmentIds = ['ee7d5f3d-858f-59d6-89b0-e5a7f437f458', '39f52dcb-ff1d-5cad-9ccb-30da803cfa85',
  'c933b7d2-edcb-5747-9378-9762659f260a', 'f13ca187-b680-5f47-b4ad-76bd474bd8a2']
const horizontalThrow = canonical.goals.find(goal => goal.id === '89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2')!
const horizontalThrowAdditionalAssessmentId = 'bcc56921-7107-5f5f-b721-3d5e0d7e1cd9'
const roadSafety = canonical.goals.find(goal => goal.id === '4a2bf015-052b-4af0-aed7-324259fa1a8a')!
const nativePhysics = nativeMapLandscapes.find(landscape => landscape.landscapeId === id.physics)!
const force = nativePhysics.goals.find(goal => goal.id === id.physicsGoal)!
const energyId = 'fixture-energy'
const landscapes: SkillLandscape[] = [nativeMapLandscapes[0], { ...nativePhysics, goals: [
  { ...nativePhysics.goals[0], contains: [force.id, energyId, memoryId, examId, horizontalThrow.id, roadSafety.id] }, force,
  { ...horizontalThrow, requires: [] }, { ...roadSafety, requires: [] },
  { ...force, id: energyId, title: 'Energie erklären' }, { ...memory, requires: [] }, { ...assessment, requires: [] },
] }]
const phaseId = 'composition:de-he-gym-sekii-physics-gk:structure:physics-e-phase'
const topicId = 'composition:de-he-gym-sekii-physics-gk:structure:physics-e1-motion'
const energyTopicId = 'composition:de-he-gym-sekii-physics-gk:structure:physics-e2-newton-and-conservation'
const view = { viewFormatVersion: '1.2', viewId: 'de-he-gym-sekii-physics-gk', landscapeId: id.physics,
  scope: { schoolForm: 'Gymnasium', jurisdiction: 'DE-HE', stage: 'Sekundarstufe II', durationModel: 'G9' }, rootNodes: [
    { kind: 'structure', id: 'physics-sekii-gk', label: 'Sekundarstufe II', children: [
      { kind: 'structure', id: 'physics-e-phase', label: 'Einführungsphase', children: [
        // This partial E.1 projection contains the throw, while the source also offers road safety.
        { kind: 'structure', id: 'physics-e1-motion', label: 'E.1 Bewegungen und ihre Beschreibung', children: [
          { kind: 'goalEntry', goalId: force.id }, { kind: 'goalEntry', goalId: horizontalThrow.id },
        ] },
        { kind: 'structure', id: 'physics-e2-newton-and-conservation', label: 'E.2 Energie', children: [{ kind: 'goalEntry', goalId: energyId }] },
        { kind: 'structure', id: 'physics-he-ephase-cross-topic-assessments', label: 'Themenübergreifende Prüfungen', children: [{ kind: 'goalEntry', goalId: examId }] },
        { kind: 'goalEntry', goalId: memoryId },
      ] },
    ] },
  ] }
const deck = { deckId: 'de_gymnasium_physics_mechanics_ephase', title: memory.title, cards: [
  // Deck format 2 names understanding goals in originGoalIds; e2-a keeps the legacy tag encoding.
  { id: 'e1-a', front: 'E1 Frage A', back: 'E1 Antwort A', originGoalIds: [force.id], category: 'E1', tags: ['GK'] },
  { id: 'e1-b', front: 'E1 Frage B', back: 'E1 Antwort B', originGoalIds: [force.id], category: 'E1', tags: ['GK'] },
  { id: 'e2-a', front: 'E2 Frage', back: 'E2 Antwort', category: 'E2', tags: ['GK', 'goal:' + energyId] },
  // Issue #85: a card passed in Verified Recall has left the box; a locked card waits for its understanding goal.
  { id: 'e1-removed', front: 'E1 Frage geprüft', back: 'E1 Antwort geprüft', originGoalIds: [force.id], category: 'E1', tags: ['GK'] },
  { id: 'e1-locked', front: 'E1 Frage gesperrt', back: 'E1 Antwort gesperrt', originGoalIds: [force.id], category: 'E1', tags: ['GK'] },
] }
function monitorBoard(dialog: Locator) {
  return dialog.evaluateHandle((element, refreshEvent) => {
    const activity = { layouts: 0, busy: 0, loading: 0 }
    const result = { activity, refreshCounts: {} as Record<string, number> }
    const original = Worker.prototype.postMessage
    Worker.prototype.postMessage = function(message, ...args) {
      if (message?.cmd === 'layout') activity.layouts++
      return Reflect.apply(original, this, [message, ...args])
    }
    const canvas = element.querySelector('.lum-canvas')!
    new MutationObserver(records => {
      // Read batched mutations backwards to distinguish real false→true transitions from repeated attribute writes.
      let nextBusy = canvas.getAttribute('aria-busy')
      for (const record of records.reverse()) {
        if (record.attributeName === 'aria-busy' && record.target === canvas) {
          if (record.oldValue === 'false' && nextBusy === 'true') activity.busy++
          nextBusy = record.oldValue
        }
        for (const added of record.addedNodes) {
          if (added instanceof Element && (added.matches('.lum-loading') || added.querySelector('.lum-loading'))) activity.loading++
        }
      }
    }).observe(element, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-busy'], attributeOldValue: true })
    window.addEventListener(refreshEvent, event => {
      const reason = (event as CustomEvent).detail.reason as string
      result.refreshCounts[reason] = (result.refreshCounts[reason] ?? 0) + 1
    })
    return result
  }, LEARNER_UI_REFRESH_EVENT)
}

/**
 * Two map controls move the camera in later animation frames that they request during the action:
 * "Diese Ebene einpassen" calls fitView, which @xyflow/react 12 applies in the next frame when the nodes are
 * unchanged, and centering a search result runs two frames after the selection. Frames run their callbacks in
 * order, so after two more frames the camera has arrived and a later zoom or camera reading cannot be overtaken.
 */
async function cameraSettled(page: Page) {
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
}

async function fitLevel(dialog: Locator) {
  await dialog.getByRole('button', { name: 'Diese Ebene einpassen', exact: true }).click()
  await cameraSettled(dialog.page())
}

async function checkTabReturn(page: Page, dialog: Locator, phaseScope: string) {
  const board = dialog.locator(`.lum-canvas[data-scope-id="${phaseScope}"][aria-busy="false"]`)
  await board.waitFor()
  await fitLevel(dialog)
  await dialog.getByRole('button', { name: 'Karte verkleinern', exact: true }).click()
  const arrowSelector = '.react-flow__edge:has(path.react-flow__edge-path)'
  const arrows = board.locator(arrowSelector)
  await arrows.first().waitFor({ state: 'attached' })
  const readArrows = () => arrows.evaluateAll(edges => edges.map(edge => {
    const path = edge.querySelector<SVGPathElement>('path.react-flow__edge-path')!
    return { id: edge.getAttribute('data-id') ?? '', route: path.getAttribute('d'),
      arrow: path.getAttribute('marker-end') ?? path.getAttribute('marker-start'), length: path.getTotalLength() }
  }).sort((left, right) => left.id.localeCompare(right.id)))
  const originalArrows = await readArrows()
  assert(originalArrows.length > 1 && originalArrows.every(arrow => arrow.route && arrow.arrow && arrow.length > 0),
    'the Physics introduction phase draws its actual prerequisite arrows')
  const camera = () => board.locator('.react-flow__viewport').evaluate(element => getComputedStyle(element).transform)
  const originalCamera = await camera()
  const probe = await monitorBoard(dialog)
  const arrowProbe = await board.evaluateHandle((element, selector) => {
    const count = () => element.querySelectorAll(selector).length
    let minimum = count()
    const observer = new MutationObserver(() => { minimum = Math.min(minimum, count()) })
    observer.observe(element, { childList: true, subtree: true })
    return { stop: () => { observer.disconnect(); return minimum } }
  }, arrowSelector)
  // Headless Chromium keeps the original tab visible. Drive the same visibility listeners directly.
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
    try {
      document.dispatchEvent(new Event('visibilitychange'))
    } finally {
      Reflect.deleteProperty(document, 'visibilityState')
    }
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.waitForFunction(state => state.refreshCounts.FULL_REFRESH === 1, probe)
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  assert.equal(await arrowProbe.evaluate(state => state.stop()), originalArrows.length,
    'returning to the tab preserves the arrow count throughout the refresh')
  assert.deepEqual(await readArrows(), originalArrows, 'returning to the tab preserves the rendered arrow routes and markers')
  assert.equal(await camera(), originalCamera)
  assert.deepEqual(await probe.evaluate(state => state.activity), { layouts: 0, busy: 0, loading: 0 })
  console.log(`Physics introduction phase: ${originalArrows.length} arrows preserved on browser tab return`)
}

async function checkMapLayout(page: Page, dialog: Locator, releaseDeck: () => void, changeActiveGoal: () => void) {
  const board = dialog.locator(`.lum-canvas[data-scope-id="${topicId}"][aria-busy="false"]`)
  const node = (goalId: string) => dialog.locator(`[data-entry-id="${goalId}"]`)
  await node(examId!).waitFor()
  await board.waitFor()
  assert.equal(await node(memoryId!).count(), 0, 'the E.1 board has no topic deck before its cards arrive')
  const probe = await monitorBoard(dialog)
  releaseDeck()
  await node(memoryId!).waitFor()
  await board.waitFor()
  const afterDeck = await probe.evaluate(value => value.activity)
  assert.deepEqual(afterDeck, { layouts: 1, busy: 1, loading: 1 }, 'loading a new deck keeps the board busy until its camera is ready')
  const camera = () => dialog.locator('.react-flow__viewport').evaluate(element => (element as HTMLElement).style.transform)
  const fittedCamera = await camera()
  await dialog.getByRole('button', { name: 'Karte verkleinern', exact: true }).click()
  const chosenCamera = await camera()
  assert.notEqual(chosenCamera, fittedCamera)
  const afterZoom = await probe.evaluate(value => value.activity)
  assert.deepEqual(afterZoom, afterDeck, 'manual zoom on the ready board does not restart placement')
  const assertBoardStable = async (action: string) => {
    await board.waitFor()
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    assert.deepEqual(await probe.evaluate(value => value.activity), afterZoom, action)
    assert.equal(await camera(), chosenCamera, action)
  }
  await node(horizontalThrow.id).locator('.lum-node-main').click()
  await dialog.locator(`[data-selected-goal-id="${horizontalThrow.id}"]`).waitFor()
  await assertBoardStable('selecting another goal on the same board preserves the layout and camera')
  await dialog.locator(`[data-entry-id="${force.id}"][data-active-goal="true"] .lum-node-main`).click()
  await dialog.locator(`[data-selected-goal-id="${force.id}"]`).waitFor()
  const activeUpdates = await probe.evaluate(value => value.refreshCounts.ACTIVE_GOAL_UPDATE ?? 0)
  changeActiveGoal()
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('test-learner-update', { detail: 'ACTIVE_GOAL_UPDATE' })))
  await page.waitForFunction(({ state, previous }) => (state.refreshCounts.ACTIVE_GOAL_UPDATE ?? 0) > previous,
    { state: probe, previous: activeUpdates })
  await dialog.locator(`[data-entry-id="${horizontalThrow.id}"][data-active-goal="true"]`).waitFor()
  await dialog.locator(`[data-selected-goal-id="${horizontalThrow.id}"]`).waitFor()
  await assertBoardStable('receiving a new active goal on the same board preserves the layout and camera')
}

/** The search selects its result; a board without a search selects with Enter. Enter on a selected box opens it. */
async function selectBox(box: Locator) {
  if (!await box.evaluate(element => element.classList.contains('is-focused'))) await box.locator('.lum-node-main').press('Enter')
}

async function centerGoal(dialog: Locator, title: string) {
  const search = dialog.getByRole('textbox', { name: 'In dieser Ebene suchen' })
  if (await search.count() === 0) {
    // Small overview/child boards intentionally omit search; use their visible fit control.
    await fitLevel(dialog)
    await dialog.locator('.lum-node-main').filter({ hasText: title }).first().waitFor()
    return
  }
  await search.click()
  await search.fill(title)
  await dialog.getByRole('option').first().waitFor()
  await search.press('Enter')
  await cameraSettled(dialog.page())
}

async function checkProjectionGraph(page: Page, dialog: Locator, releaseDeck: () => void, updateProgress: () => void,
  verifyRequiredCamera = false) {
  const cart = canonical.goals.find(goal => goal.id === 'ee7d5f3d-858f-59d6-89b0-e5a7f437f458')!
  const projectile = canonical.goals.find(goal => goal.id === '39f52dcb-ff1d-5cad-9ccb-30da803cfa85')!
  const board = dialog.locator('.lum-canvas[aria-busy="false"]')
  const graph = dialog.locator('.lum-flow')
  const camera = () => graph.locator('.react-flow__viewport').evaluate(element => (element as HTMLElement).style.transform)
  const waitForThrowArrows = async () => {
    for (const assessmentId of [projectile.id, horizontalThrowAdditionalAssessmentId]) {
      await graph.locator(`.react-flow__edge[data-id="sibling:${horizontalThrow.id}->${assessmentId}"]`).waitFor({ state: 'attached' })
    }
  }
  const waitForReadable = async (id: string) => {
    await page.waitForFunction(id => {
      const el = document.querySelector(`.lum-flow [data-entry-id="${id}"]`)
      const surface = el?.closest('.lum-flow')?.getBoundingClientRect()
      const rect = el?.getBoundingClientRect()
      return rect && surface && rect.width >= 175 && rect.left >= surface.left - 1 && rect.right <= surface.right + 1
        && rect.top >= surface.top - 1 && rect.bottom <= surface.bottom + 1
    }, id)
  }
  await board.waitFor()
  await waitForReadable(projectile.id)
  const initialZoom = await dialog.getByLabel('Zoomwert').innerText()
  if (verifyRequiredCamera) {
    await page.waitForFunction(ids => {
      const board = document.querySelector('[data-testid="learner-learning-map-dialog"] .lum-flow')!
      const surface = board.getBoundingClientRect()
      return ids.every(id => {
        const rect = board.querySelector(`[data-entry-id="${id}"] .lum-node-main`)?.getBoundingClientRect()
        return rect && rect.width >= 170 && rect.left >= surface.left && rect.right <= surface.right
          && rect.top >= surface.top && rect.bottom <= surface.bottom
      })
    }, requiredAssessmentIds.slice(0, 3))
    await waitForThrowArrows()
    const framedCamera = await camera()
    await dialog.getByRole('button', { name: 'Karte verkleinern', exact: true }).click()
    await page.waitForFunction(before => (document.querySelector('.react-flow__viewport') as HTMLElement)?.style.transform !== before, framedCamera)
    const chosenCamera = await camera()
    assert.notEqual(chosenCamera, framedCamera)
    const refreshedContext = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/state'))
    await page.evaluate(() => window.dispatchEvent(new CustomEvent('test-learner-update', { detail: 'MASTERY_UPDATE' })))
    const refreshed = await (await refreshedContext).json()
    assert.deepEqual(refreshed.levelCompletion.unitAssessment.parts.map((part: { goalId: string }) => part.goalId), requiredAssessmentIds)
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    assert.equal(await camera(), chosenCamera, 'a fresh equal-valued assessment array from a LearnerView refresh never overwrites manual zoom')
    await dialog.getByRole('button', { name: 'Lernkarte schließen', exact: true }).click()
    await dialog.waitFor({ state: 'hidden' })
    await page.getByTestId('learner-main-content').getByTestId('learner-learning-map-open').click()
    await dialog.waitFor()
    await board.waitFor()
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    assert.equal(await camera(), chosenCamera, 'reopening the previously closed map preserves the learner camera rather than reframing its selected assessment')
  }
  const count = graph.locator('[data-entry-kind="assessment"]')
  await fitLevel(dialog)
  await page.waitForFunction(() => document.querySelectorAll('.lum-flow [data-entry-kind="assessment"]').length === 6)
  assert.equal(await count.count(), 6)
  assert(await count.evaluateAll(nodes => nodes.every(node => getComputedStyle(node).opacity === '1')),
    'neighbouring assessments retain full contrast when a peer is selected')
  await centerGoal(dialog, cart.title)
  await waitForReadable(cart.id)
  await selectBox(graph.locator(`[data-entry-id="${cart.id}"]`))
  await dialog.locator(`[data-selected-goal-id="${cart.id}"]`).waitFor()
  const probe = await monitorBoard(dialog)
  releaseDeck()
  await page.waitForFunction(value => value.activity.layouts === 1, probe)
  await board.waitFor()
  await centerGoal(dialog, memory.title)
  await graph.locator(`[data-entry-id="${memoryId}"]`).waitFor()
  assert.equal(await dialog.getByTestId('native-cockpit-map').getAttribute('data-selected-goal-id'), cart.id,
    'locating a borrowed deck does not route the cockpit away from the selected goal')
  const afterDeck = await probe.evaluate(value => value.activity)
  assert.deepEqual(afterDeck, { layouts: 1, busy: 1, loading: 1 }, 'a real deck changes the graph topology exactly once')
  await centerGoal(dialog, horizontalThrow.title)
  await waitForReadable(horizontalThrow.id)
  if (verifyRequiredCamera) await waitForThrowArrows()
  const goal = graph.locator(`[data-entry-id="${horizontalThrow.id}"]`)
  await goal.getByRole('img', { name: 'Noch offen' }).waitFor()
  const originalNode = await goal.elementHandle()
  const beforeMastery = await camera()
  const masteryUpdates = await probe.evaluate(value => value.refreshCounts.MASTERY_UPDATE ?? 0)
  updateProgress()
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('test-learner-update', { detail: 'MASTERY_UPDATE' })))
  await page.waitForFunction(({ state, previous }) => (state.refreshCounts.MASTERY_UPDATE ?? 0) > previous,
    { state: probe, previous: masteryUpdates })
  const directEvidence = goal.getByRole('img', { name: 'Fachziel, direkt nachgewiesen', exact: true })
  await directEvidence.waitFor()
  assert.equal(await directEvidence.getAttribute('data-testid'), 'learning-map-direct-evidence')
  assert.equal(await directEvidence.locator('.lucide-target').count(), 1, 'the check badge keeps the goal glyph')
  assert.deepEqual(await probe.evaluate(value => value.activity), afterDeck, 'mastery updates without rearranging the graph')
  assert(await originalNode?.evaluate(element => element.isConnected), 'the same graph node remains mounted')
  assert.equal(await camera(), beforeMastery)
  return initialZoom
}

/** Real E.1 compares its declared children; each child owns its actual assessment leaves. */
async function checkNestedProjectionGraph(page: Page, dialog: Locator, releaseDeck: () => void,
  updateProgress: () => void, viewId: string, verifyRequiredCamera: boolean) {
  const parentScope = `composition:${viewId}:structure:physics-e1-motion`
  const parent = dialog.locator(`.lum-canvas[data-scope-id="${parentScope}"][aria-busy="false"]`)
  const camera = () => dialog.locator('.react-flow__viewport').evaluate(element => (element as HTMLElement).style.transform)
  const children = [
    // Since the pilot integration (1 Dec 2026) part A stands beside part D at the end of U2, so U1 has no task of its own.
    { id: 'physics-e1-uniform-motion', title: 'Gleichförmige Bewegung', assessments: [] as string[] },
    { id: 'physics-e1-accelerated-and-free-fall', title: 'Freier Fall schwerer Kugeln',
      assessments: [requiredAssessmentIds[3], requiredAssessmentIds[0], 'f41e4e30-794e-5ce4-ba5e-cc72712cd691'] },
    { id: 'physics-e1-air-and-vacuum', title: 'Kugel und Feder, Luft und Vakuum', assessments: [requiredAssessmentIds[2]] },
    { id: 'physics-e1-two-motions', title: 'Zwei Bewegungen zugleich',
      assessments: [requiredAssessmentIds[1], horizontalThrowAdditionalAssessmentId] },
  ]
  await parent.waitFor()
  await fitLevel(dialog)
  await page.waitForFunction(() => document.querySelectorAll('.lum-flow [data-entry-kind="unit"]').length === 4)
  assert.deepEqual((await parent.locator('[data-entry-kind="unit"]').evaluateAll(nodes =>
    nodes.map(node => node.getAttribute('data-entry-id')))).sort(),
  children.map(child => `composition:${viewId}:structure:${child.id}`).sort())
  const initialZoom = await dialog.getByLabel('Zoomwert').innerText()
  await dialog.getByRole('button', { name: 'Karte verkleinern', exact: true }).click()
  const chosenCamera = await camera()
  const refreshedContext = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/state'))
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('test-learner-update', { detail: 'MASTERY_UPDATE' })))
  const refreshed = await (await refreshedContext).json()
  if (verifyRequiredCamera) assert.deepEqual(refreshed.levelCompletion.unitAssessment.parts.map((part: { goalId: string }) => part.goalId), requiredAssessmentIds)
  await parent.waitFor()
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  assert.equal(await camera(), chosenCamera, 'refresh preserves the manually chosen parent-board camera')
  await dialog.getByRole('button', { name: 'Lernkarte schließen', exact: true }).click()
  await dialog.waitFor({ state: 'hidden' })
  await page.getByTestId('learner-main-content').getByTestId('learner-learning-map-open').click()
  await parent.waitFor()
  assert.equal(await camera(), chosenCamera, 'reopening preserves the explicitly chosen parent scope and camera')
  const deckProbe = await monitorBoard(dialog)
  releaseDeck()
  await parent.locator(`[data-entry-id="${memoryId}"]`).waitFor()
  await parent.waitFor()
  // The one column of a phone is laid out without ELK, so its worker gets nothing to do.
  const layouts = page.viewportSize()!.width <= 760 ? 0 : 1
  assert.deepEqual(await deckProbe.evaluate(value => value.activity), { layouts, busy: 1, loading: 1 },
    'the real deck changes parent-board topology exactly once')
  const observed: string[] = []
  for (const child of children) {
    const scopeId = `composition:${viewId}:structure:${child.id}`
    const unit = parent.locator(`[data-entry-id="${scopeId}"]`)
    await centerGoal(dialog, child.title)
    await unit.getByRole('button', { name: `${child.title} öffnen`, exact: true }).press('Enter')
    const board = dialog.locator(`.lum-canvas[data-scope-id="${scopeId}"][aria-busy="false"]`)
    await board.waitFor()
    await fitLevel(dialog)
    await page.waitForFunction(count => document.querySelectorAll('.lum-flow [data-entry-kind="assessment"]').length === count,
      child.assessments.length)
    const leaves = board.locator('[data-entry-kind="assessment"]')
    const ids = await leaves.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-entry-id')!))
    assert.deepEqual(ids.sort(), [...child.assessments].sort(), `${child.id}: exact declared assessment membership`)
    observed.push(...ids)
    await board.locator(`[data-entry-id="${memoryId}"]`).waitFor()
    if (child.assessments.length === 0) {
      await dialog.getByTestId('learning-map-up').click()
      await parent.waitFor()
      continue
    }
    const selectedAssessment = child.assessments.at(-1)!
    await centerGoal(dialog, canonical.goals.find(goal => goal.id === selectedAssessment)!.title)
    await selectBox(board.locator(`[data-entry-id="${selectedAssessment}"]`))
    await dialog.locator(`[data-selected-goal-id="${selectedAssessment}"]`).waitFor()
    assert(await leaves.evaluateAll(nodes => nodes.every(node => getComputedStyle(node).opacity === '1')),
      'assessments retain full contrast when a peer is selected on their real child board')
    if (child.id === 'physics-e1-accelerated-and-free-fall') {
      const protocol = requiredAssessmentIds[3]
      await centerGoal(dialog, canonical.goals.find(goal => goal.id === protocol)!.title)
      await board.locator(`[data-entry-id="${protocol}"] .lum-node-main`).press('Enter')
      await dialog.waitFor({ state: 'hidden' })
      await page.getByRole('heading', { name: canonical.goals.find(goal => goal.id === protocol)!.title, exact: true }).first().waitFor()
      await page.getByTestId('learner-main-content').getByTestId('learner-learning-map-open').click()
      await board.waitFor()
    }
    if (child.id === 'physics-e1-two-motions') {
      for (const assessmentId of child.assessments) await board.locator(
        `.react-flow__edge[data-id="sibling:${horizontalThrow.id}->${assessmentId}"]`).waitFor({ state: 'attached' })
      await centerGoal(dialog, horizontalThrow.title)
      const goal = board.locator(`[data-entry-id="${horizontalThrow.id}"]`)
      await goal.getByRole('img', { name: 'Noch offen' }).waitFor()
      const original = await goal.elementHandle()
      await dialog.getByRole('button', { name: 'Karte verkleinern', exact: true }).click()
      const before = await camera()
      const progressProbe = await monitorBoard(dialog)
      const masteryUpdates = await progressProbe.evaluate(value => value.refreshCounts.MASTERY_UPDATE ?? 0)
      updateProgress()
      await page.evaluate(() => window.dispatchEvent(new CustomEvent('test-learner-update', { detail: 'MASTERY_UPDATE' })))
      await page.waitForFunction(({ state, previous }) => (state.refreshCounts.MASTERY_UPDATE ?? 0) > previous,
        { state: progressProbe, previous: masteryUpdates })
      await goal.getByRole('img', { name: 'Fachziel, direkt nachgewiesen', exact: true }).waitFor()
      assert.deepEqual(await progressProbe.evaluate(value => value.activity), { layouts: 0, busy: 0, loading: 0 },
        'mastery refresh preserves the real child graph without a second layout')
      assert(await original?.evaluate(element => element.isConnected))
      assert.equal(await camera(), before)
    }
    await dialog.getByTestId('learning-map-up').click()
    await parent.waitFor()
  }
  assert.deepEqual(observed.sort(), [...requiredAssessmentIds, horizontalThrowAdditionalAssessmentId,
    'f41e4e30-794e-5ce4-ba5e-cc72712cd691'].sort(), 'all six assessments remain covered across their four real children')
  return initialZoom
}

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const cacheDir = await mkdtemp(join(tmpdir(), 'skillpilot-he-memory-'))
const server = await createServer({ root: appRoot, configFile: false, cacheDir, logLevel: 'error',
  define: { 'import.meta.env.VITE_API_BASE': JSON.stringify(''), __UNIT_MAP_LEARNING_MATERIALS__: JSON.stringify(materials) }, plugins: [react(), tailwindcss(), {
    name: 'he-memory-no-service-worker', resolveId(source) { if (source === 'virtual:pwa-register') return '\0he-memory-pwa' },
    load(source) { if (source === '\0he-memory-pwa') return 'export const registerSW = () => () => {}' },
  }], optimizeDeps: { entries: ['index.html'], include: ['react/jsx-dev-runtime'] },
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false } })
await server.listen()
const address = server.httpServer!.address()
assert(address && typeof address !== 'string')
const origin = `http://127.0.0.1:${address.port}`
const browser = await chromium.launch({ headless: true })
const scenarios: {
  width: number
  height?: number
  viewFile?: string
  futureTopic?: boolean
  switchDuringSave?: boolean
  backgroundOverlap?: boolean
  deckDuringSearch?: boolean
  checkChildBoard?: boolean
  flatCameraFixture?: boolean
}[] = [
  { width: 1440, viewFile: 'de-he-sekii-gk', checkChildBoard: true },
  ...['de-he-gk-g8', 'de-he-sekii-gk'].flatMap(viewFile => [
    ...[390, 761, 1024, 1440].map(width => ({ width, height: width === 1024 ? 650 : 900, viewFile })),
  ]),
  ...[{ width: 1024, height: 900 }, { width: 1024, height: 650 }, { width: 1100, height: 900 }, { width: 1440, height: 900 }]
    .map(size => ({ ...size, viewFile: 'de-he-sekii-lk' })),
  // A separate synthetic flat board retains the earlier three-required-peer camera regression.
  ...[{ width: 1024, height: 900 }, { width: 1024, height: 650 }, { width: 1100, height: 900 }, { width: 1440, height: 900 }]
    .map(size => ({ ...size, viewFile: 'de-he-sekii-lk', flatCameraFixture: true })),
  { width: 1440, futureTopic: false, switchDuringSave: false, backgroundOverlap: false },
  { width: 390, futureTopic: false, switchDuringSave: false, backgroundOverlap: false, deckDuringSearch: true },
  { width: 1440, futureTopic: true, switchDuringSave: false, backgroundOverlap: false },
  { width: 1440, futureTopic: false, switchDuringSave: true, backgroundOverlap: false },
  { width: 1440, futureTopic: false, switchDuringSave: true, backgroundOverlap: true },
]
try {
  for (const scenario of scenarios) {
    const { width, futureTopic, switchDuringSave, backgroundOverlap, viewFile, deckDuringSearch, checkChildBoard, flatCameraFixture } = scenario
    const dataView = viewFile ? JSON.parse(await readFile(new URL(
      `../../curricula/DE/Gymnasium/composition-views/physik/${viewFile}.view.json`, import.meta.url), 'utf8')) : view
    if (flatCameraFixture) {
      const flatten = (nodes: typeof dataView.rootNodes) => {
        for (const node of nodes) {
          if (node.kind !== 'structure') continue
          if (node.id === 'physics-e1-motion') {
            // Compact synthetic UI board: the response still declares all four required parts.
            // Keep the current assessed goals and six assessments; outside prerequisites stay context.
            const goals = ['971beafa-6ba5-4c82-ac8b-7ebf66eec3dd', horizontalThrow.id,
              ...Array.from({ length: 6 }, (_, index) => `camera-optional-preparation-${index}`),
              ...requiredAssessmentIds.slice(0, 3), horizontalThrowAdditionalAssessmentId,
              'f41e4e30-794e-5ce4-ba5e-cc72712cd691']
            node.children = [...goals.map(goalId => ({ kind: 'goalEntry', goalId })),
              { kind: 'structure', id: 'camera-fourth-part', label: 'Separate fourth-part camera fixture',
                children: [{ kind: 'goalEntry', goalId: requiredAssessmentIds[3] }] }]
            // Four required IDs stay in the response, while only three have positions on this comparison board.
            delete node.childOrder // The original four-structure order does not describe this synthetic fixture.
          }
          else flatten(node.children)
        }
      }
      flatten(dataView.rootNodes)
    }
    const profile = nativeMapProfile(true)
    if (viewFile) {
      const config = JSON.parse(profile.personalCurriculum)
      config[id.root] = { selected: true, filterId: 'DE-HE', durationModel: dataView.scope.durationModel ?? 'G9', stage: dataView.scope.stage }
      config[id.physics].filterId = dataView.scope.courseProfile
      if (dataView.scope.stage === 'CrossStage') config.__skillpilot_stage_scope_sek1__ = { selected: true }
      profile.personalCurriculum = JSON.stringify(config)
    }
    const cameraFoundation = '971beafa-6ba5-4c82-ac8b-7ebf66eec3dd'
    // Opaque UI geometry only: three nearby required peers, one required part on another board,
    // and a distant optional peer. The real curriculum and all four returned part IDs stay intact.
    const cameraRequires = new Map([
      [cameraFoundation, []], [horizontalThrow.id, [cameraFoundation]],
      [requiredAssessmentIds[0], [cameraFoundation]], [requiredAssessmentIds[1], [horizontalThrow.id]],
      [requiredAssessmentIds[2], [cameraFoundation]], [horizontalThrowAdditionalAssessmentId, [horizontalThrow.id]],
      ['f41e4e30-794e-5ce4-ba5e-cc72712cd691', ['camera-optional-preparation-5']],
    ])
    const cameraCanonical = flatCameraFixture ? { ...canonical, goals: [
      ...canonical.goals.map(goal => cameraRequires.has(goal.id) ? { ...goal, requires: cameraRequires.get(goal.id)! } : goal),
      ...Array.from({ length: 6 }, (_, index) => ({ ...force, id: `camera-optional-preparation-${index}`,
        title: `Optional camera context ${index + 1}`, contains: [],
        requires: [index === 0 ? cameraFoundation : `camera-optional-preparation-${index - 1}`] })),
    ] } : canonical
    const dataLandscapes = viewFile ? [nativeMapLandscapes[0], cameraCanonical] : landscapes
    const dataTopic = `composition:${dataView.viewId}:structure:physics-e1-motion`
    const initialGoal = viewFile ? canonical.goals.find(goal => goal.id === '39f52dcb-ff1d-5cad-9ccb-30da803cfa85')! : force
    const mastery: Record<string, number> = {}
    const checkLayout = width === 1440 && !futureTopic && !switchDuringSave
    let releaseDeck!: () => void
    const delayedDeck = new Promise<void>(resolve => { releaseDeck = resolve })
    const context = await browser.newContext({ viewport: { width, height: scenario.height ?? 960 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
    await context.addInitScript('globalThis.__name = (target) => target')
    await context.addInitScript(({ learner, root, terms }) => {
      localStorage.setItem('skillpilot_lang', 'de')
      localStorage.setItem('skillpilot_role', 'learner')
      localStorage.setItem('skillpilot_id', learner)
      localStorage.setItem('skillpilot_learner_landscape', root)
      localStorage.setItem('skillpilot_terms_accepted_version', terms)
      class TestEventSource extends EventTarget {
        readyState = 1
        constructor() { super(); window.addEventListener('test-learner-update', this.update) }
        onmessage: ((event: MessageEvent) => void) | null = null
        update = (event: Event) => {
          const detail = (event as CustomEvent).detail
          this.onmessage?.(new MessageEvent('message', { data: JSON.stringify(typeof detail === 'string' ? { type: detail } : detail) }))
        }
        close() { window.removeEventListener('test-learner-update', this.update) }
      }
      Object.defineProperty(window, 'EventSource', { configurable: true, value: TestEventSource })
    }, { learner: id.learner, root: id.root, terms: CURRENT_TERMS_VERSION })
    context.setDefaultTimeout(30_000)
    const page = await context.newPage()
    const errors: string[] = [], unexpected: string[] = []
    const writes: { srsState: Record<string, { repetition?: number; nextReview?: number }> }[] = []
    let revision = '2026-11-18T08:00:00Z'
    let savePending = false, getsDuringWrite = 0, conflicts = 0
    const verifiedRecall = { status: 'passed', passedAt: '2026-11-01T08:00:00Z' }
    const outside = { id: 'e2-a', interval: 1, repetition: 1, ef: 2.5, nextReview: 0 }
    const removed = { id: 'e1-removed', interval: 1, repetition: 1, ef: 2.5, nextReview: 0, verifiedRecall }
    let lockedCardIds = ['e1-locked']
    let srsState: Record<string, unknown> = {
      'e1-a': { id: 'e1-a', interval: 1, repetition: 1, ef: 2.5, nextReview: futureTopic ? Date.now() + 86_400_000 : 0 },
      'e1-b': { id: 'e1-b', interval: 1, repetition: 1, ef: 2.5, nextReview: futureTopic ? Date.now() + 86_400_000 : 0 }, 'e2-a': outside,
      'e1-removed': removed,
    }
    const cameraContext = viewFile === 'de-he-sekii-lk'
    const learnerState = { activeGoal: { id: initialGoal.id }, frontier: [{ id: initialGoal.id }],
      goals: { planned: [{ id: id.physicsRoot }], mastered_count: 0, total_count: 6, personalized: { mastered_atomic: 0, total_atomic: 5 } },
      stateMachine: { activeGoal: { id: initialGoal.id }, goalOptions: [], requiredAction: null },
      ...(cameraContext ? { levelCompletion: {
        calculationStatus: 'valid', contextRef: 'camera-scope', profileId: 'automatic:' + dataTopic,
        profileRevision: '1', curriculumGeneration: 'camera-generation', learnerRevision: 1,
        title: { de: 'E.1 Bewegungen und ihre Beschreibung' }, complete: false,
        masteredTargetCount: 0, waivedTargetCount: 0, pendingTargetCount: requiredAssessmentIds.length, targetCount: requiredAssessmentIds.length,
        masteredAssessmentCount: 0, requiredAssessmentCount: requiredAssessmentIds.length, waivedTargetGoalIds: [],
        assessments: requiredAssessmentIds.map(goalId => ({ goalId, title: { de: canonical.goals.find(goal => goal.id === goalId)!.title },
          mastered: false, startAvailable: false })), profileOptions: [], directAssessmentRunning: false, actions: [],
        unitAssessment: { sectionGoalId: dataTopic, revision: 'camera-contract', passed: false,
          parts: requiredAssessmentIds.map(goalId => ({ goalId, title: { de: canonical.goals.find(goal => goal.id === goalId)!.title },
            passed: false, materialCurrent: true })), planningCreditGoalIds: [], individuallyOpenGoalIds: [] },
      } } : {}),
    }
    page.on('pageerror', error => errors.push(error.message))
    await context.route('**/*', async route => {
      const request = route.request(), url = new URL(request.url()), path = url.pathname
      const json = (body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
      // Most goals have no lesson; reading that is no write.
      if (request.method() === 'GET' && /^\/api\/ui\/goal-(lessons|exercises)\//.test(path)) return route.fulfill({ status: 204 })
      if (url.origin !== origin) return route.abort()
      if (path.includes('de_gymnasium_physics_flashcards_mechanics_ephase.')) {
        if (checkLayout || viewFile || deckDuringSearch) await delayedDeck
        return viewFile ? route.fulfill({ contentType: 'application/json', path: fileURLToPath(new URL(
          '../../curricula/DE/Gymnasium/memory-decks/de_gymnasium_physics_flashcards_mechanics_ephase.de.json', import.meta.url)) }) : json(deck)
      }
      if (!path.startsWith('/api/')) return route.continue()
      if (path === '/api/ui/curriculum-catalog') return json({ error: 'Repository curriculum mode' }, 404)
      if (path === '/api/ui/landscapes') return json({ summaries: dataLandscapes.map(landscape => ({ curriculumId: landscape.landscapeId,
        title: landscape.title, subject: landscape.subject ?? 'Gymnasium', filename: `${landscape.landscapeId}.json`, frameworkId: 'canonical-gymnasium',
        country: 'DE', region: 'DE', type: 'GYMNASIUM', level: 'Sekundarstufe', locale: 'de-DE', schoolType: 'Gymnasium', qualityMaturity: 'M6' })) })
      if (path === '/api/ui/composition-views/match') {
        return json(url.searchParams.get('landscapeId') === id.physics ? dataView
          : { viewId: 'fixture-root', landscapeId: id.root, scope: dataView.scope, rootNodes: [{ kind: 'landscapeEntry', landscapeId: id.physics }] })
      }
      if (path.endsWith(`/landscapes/${id.root}/closure`)) return json(dataLandscapes)
      const suffix = path.replace(`/api/ui/learners/${id.learner}`, '')
      if (request.method() === 'GET' && suffix === `/exam-passes/${examId}`) {
        return json([{ passedAt: '2026-11-17T08:00:00Z', earnedPoints: 18, maxPoints: 25, passingPoints: 15,
          fingerprint: 'sha256:' + 'a'.repeat(64) }])
      }
      if (viewFile && suffix.startsWith('/exam-passes/') && request.method() === 'GET') return json([])
      if (!suffix && request.method() === 'GET') return json({ ...profile, activeGoalId: learnerState.activeGoal.id })
      if (suffix === '/mastery') return json({ mastery })
      if (suffix === '/state') return json(learnerState)
      if (suffix === '/unit-introduction') {
        return json({ orientationGoalId: null })
      }
      if (suffix === '/resume') return json({ lastActivityAt: '2026-11-18T08:00:00Z', scheduledDeletionAt: '2027-05-18T08:00:00Z' })
      if (suffix === '/personalization-plan') return json({ stage: 'COMPLETE', options: [], displayOptions: [], navigationOptions: [],
        currentSelectedOptions: [], completedDecisions: [], preservedDecisions: [], pendingDecisions: [], canReopenMigratedPersonalization: false, problemCode: null })
      if (suffix === '/learning-plans') return json({ asOf: '2026-11-18', followLearningPlans: false, plans: [], status: {
        asOf: '2026-11-18', periodBasis: 'DAY', periodStart: '2026-11-18', periodEnd: '2026-11-18', timeZone: 'Europe/Berlin', language: 'de',
        evaluable: false, statusText: '', noticeText: null, activeGoal: null, followLearningPlans: false, resumeAvailable: false, subjects: [], unavailablePlanCount: 0 } })
      if (suffix === `/client-state/${memoryId}`) {
        if (request.method() === 'PUT') {
          const body = request.postDataJSON()
          if (body.expectedUpdatedAt !== revision) { conflicts++; return json({ error: 'revision conflict' }, 409) }
          writes.push(body)
          savePending = true
          if (switchDuringSave) await new Promise(resolve => setTimeout(resolve, 1500))
          srsState = body.srsState
          revision = new Date(Date.parse('2026-11-18T08:10:00Z') + writes.length * 1000).toISOString()
          savePending = false
          return json({ savedAt: revision })
        }
        if (savePending) getsDuringWrite++
        return json({ srsState, updatedAt: revision, lockedCardIds })
      }
      if (viewFile && suffix.startsWith('/client-state/') && request.method() === 'GET') return json({ srsState: {}, updatedAt: revision })
      if (suffix === '/content-selection' || suffix === '/content-materials') return json({ error: 'Optional pilot disabled' }, 404)
      unexpected.push(`${request.method()} ${path}`)
      return json({ error: 'Unexpected isolated browser request' }, 404)
    })
    await page.goto(`${origin}/learner/${initialGoal.id}?l=${id.root}`, { waitUntil: 'domcontentloaded' })
    await page.getByTestId('learner-current-goal').getByRole('heading', { name: initialGoal.title, exact: true }).first().waitFor({ timeout: 30_000 }).catch(async error => { console.error({ stage: 'initial goal', flatCameraFixture, url: page.url(), body: (await page.locator('body').innerText()).slice(0, 3200), errors, unexpected }); throw error })
    const opener = page.getByTestId('learner-main-content').getByTestId('learner-learning-map-open')
    await opener.click()
    const dialog = page.getByTestId('learner-learning-map-dialog')
    const initialTopic = viewFile && !flatCameraFixture
      ? `composition:${dataView.viewId}:structure:physics-e1-two-motions` : dataTopic
    await page.locator(`.lum-canvas[data-scope-id="${initialTopic}"][aria-busy="false"]`).waitFor({ timeout: 15_000 }).catch(async error => {
      console.error({ width, board: await page.locator('.lum-canvas').getAttribute('data-scope-id'),
        map: await dialog.innerText(), errors, unexpected })
      throw error
    })
    if (viewFile && !flatCameraFixture) {
      assert.equal(await dialog.locator('.lum-canvas').getAttribute('data-scope-id'), initialTopic,
        'the real selected B assessment opens its actual two-motions child')
      await dialog.getByTestId('learning-map-up').click()
      await dialog.locator(`.lum-canvas[data-scope-id="${dataTopic}"][aria-busy="false"]`).waitFor()
      console.log(JSON.stringify({ navigation: 'actual child to parent via visible up button', initialTopic, parent: dataTopic, width }))
    }
    assert.equal(await dialog.locator('.lum-scope-actions, .lum-inspector, .unit-introduction, [data-testid="unit-assessment-summary"], [data-testid="learner-unit-assignment"], [data-testid="learning-map-flashcard-practice"]').count(), 0,
      'the real subject map shows only its header and graph, including nested topic boards')
    if (checkChildBoard) {
      await dialog.getByTestId('learning-map-up').click()
      await checkTabReturn(page, dialog, `composition:${dataView.viewId}:structure:physics-e-phase`)
      await dialog.locator(`[data-entry-id="${dataTopic}"] .lum-node-open`).press('Enter')
      const topicBoard = dialog.locator(`.lum-canvas[data-scope-id="${dataTopic}"][aria-busy="false"]`)
      await topicBoard.waitFor()
      releaseDeck()
      // The released deck adds its node and lays the E.1 board out anew. Its nodes appear before its camera
      // is placed, and the map ignores a zoom-in pressed in between, so zoom only once the deck sits on the ready board.
      await topicBoard.locator(`[data-entry-id="${memoryId}"]`).waitFor()
      const nestedScope = `composition:${dataView.viewId}:structure:physics-e1-accelerated-and-free-fall`
      const title = 'Freier Fall schwerer Kugeln'
      await centerGoal(dialog, title)
      const unit = dialog.locator(`[data-entry-id="${nestedScope}"]`)
      assert.equal(await unit.getByRole('button', { name: /üben/i }).count(), 0)
      await unit.getByRole('button', { name: `${title} öffnen`, exact: true }).press('Enter')
      const board = dialog.locator(`.lum-canvas[data-scope-id="${nestedScope}"][aria-busy="false"]`)
      await board.waitFor()
      await board.locator('[data-entry-id="09029573-864f-40ca-bf8a-cee7bf6dcb73"] .lum-node-main').waitFor()
      assert.equal(await board.getByRole('button', { name: /^Üben(\s|:|$)/ }).count(), 0)
      assert.deepEqual(writes, [], 'opening the nested board never writes a result')
      assert.deepEqual(unexpected, [])
      assert.deepEqual(errors, [])
      await context.close()
      continue
    }
    if (viewFile) {
      const initialZoom = flatCameraFixture
        ? await checkProjectionGraph(page, dialog, releaseDeck, () => { mastery[horizontalThrow.id] = 1 }, cameraContext)
        : await checkNestedProjectionGraph(page, dialog, releaseDeck, () => { mastery[horizontalThrow.id] = 1 }, dataView.viewId, cameraContext)
      if (width === 390 || width === 1440) {
        // A task belongs to the unit of what it examines (3 December 2026). Deep links open the child
        // that teaches its understanding goal. Its authored task-only group stays hidden on the phase board.
        const scope = (section: string) => `composition:${dataView.viewId}:structure:${section}`
        // The map renders only the nodes in view, so each board is fitted before a node is counted.
        const board = async (section: string) => {
          const canvas = dialog.locator(`.lum-canvas[data-scope-id="${scope(section)}"][aria-busy="false"]`)
          await canvas.waitFor()
          await fitLevel(dialog)
          return canvas
        }
        const cases = [
          { id: '716acf20-d882-5152-9735-099876d631b4', examined: '8da5c981-8216-5fcd-a393-19f392ae2006',
            unit: 'physics-q1-coulomb-field', topic: 'electrical-source-d7bc20e0-5ee9-593a-a7a9-d7cbb88392e6',
            phase: 'physics-q1', group: 'existing-assessment-path-549a427d-f10a-5537-990e-6fdd7466848b' },
          { id: 'e0932fef-9e1c-5c95-b00c-7589e76d0e83', examined: 'fdcd5faf-f9bf-4fa9-87f4-4e22d8d3387c',
            unit: 'physics-q2-induction-foundations', topic: 'he-physics-topic-b2b74d0a-575c-5c6b-8e24-b0b0f32c1126',
            phase: 'physics-q2', group: 'physics-current-magnetic-fields-1969c687' },
        ]
        for (const example of cases) {
          const title = canonical.goals.find(goal => goal.id === example.id)!.title
          await page.goto(`${origin}/learner/${example.id}?l=${id.root}`, { waitUntil: 'domcontentloaded' })
          await page.getByTestId('learner-current-goal').getByRole('heading', { name: title, exact: true }).first().waitFor()
          await opener.click()
          const unitBoard = await board(example.unit).catch(async error => {
            console.error({ viewFile, width, task: example.id, board: await dialog.locator('.lum-canvas').getAttribute('data-scope-id'),
              map: (await dialog.innerText()).slice(0, 1600), errors, unexpected })
            throw error
          })
          await unitBoard.locator(`[data-entry-id="${example.examined}"] .lum-node-main`).waitFor()
          const leaf = unitBoard.locator(`[data-entry-id="${example.id}"][data-entry-kind="assessment"]`)
          await leaf.waitFor()
          assert.equal(await leaf.locator('.lum-node-meta').innerText(), 'Prüfung', 'a moved task names its kind, not the group it left')
          assert.equal(await leaf.locator('.lum-node-open').count(), 1, 'its arrow opens the task')
          await dialog.locator(`[data-selected-goal-id="${example.id}"]`).waitFor()
          // The phase board where the group stood shows neither the task nor its emptied group any more.
          await dialog.getByTestId('learning-map-up').click()
          const topicBoard = await board(example.topic)
          await topicBoard.locator(`[data-entry-id="${scope(example.unit)}"]`).waitFor()
          await dialog.getByTestId('learning-map-up').click()
          const groupBoard = await board(example.phase)
          await groupBoard.locator(`[data-entry-id="${scope(example.topic)}"]`).waitFor()
          assert.equal(await groupBoard.locator(`[data-entry-id="${example.id}"]`).count(), 0, 'the task left the phase board')
          assert.equal(await groupBoard.locator(`[data-entry-id="${scope(example.group)}"]`).count(), 0, 'its emptied group is not shown')
        }
      }
      assert.deepEqual(errors, [])
      assert.deepEqual(unexpected, [])
      assert.deepEqual(writes, [], 'browsing actual assessments and their D handoff never writes a learner result')
      console.log(`${flatCameraFixture ? 'synthetic three-visible/four-required camera fixture' : 'real nested ' + viewFile} ${width}×${scenario.height}: initial zoom ${initialZoom}, stable on mastery refresh`)
      await context.close()
      continue
    }
    if (checkLayout) await checkMapLayout(page, dialog, releaseDeck, () => {
      learnerState.activeGoal.id = horizontalThrow.id
      learnerState.stateMachine.activeGoal.id = horizontalThrow.id
    })
    const practice = dialog.getByRole('button', { name: `Lernkarten zu E.1 üben: ${memory.title}`, exact: true })
    if (!futureTopic && !switchDuringSave) {
      assert.equal(await dialog.getByRole('heading', { name: 'Ein Ball rollt vom Tisch. Wo landet er?', exact: true }).count(), 0,
        'the unit introduction stays in the Cockpit rather than above the graph')
      if (width === 390) await centerGoal(dialog, horizontalThrow.title)
      const throwNode = dialog.locator(`[data-entry-id="${horizontalThrow.id}"]`)
      const subjectGoal = throwNode.locator('.lum-node-main')
      await subjectGoal.waitFor()
      if (deckDuringSearch) {
        assert.equal(await dialog.locator(`[data-entry-id="${memoryId}"]`).count(), 0)
        const hydration = await monitorBoard(dialog)
        releaseDeck()
        // One column on a phone is arranged without the layout worker.
        const layouts = width <= 760 ? 0 : 1
        await page.waitForFunction(([value, count]) => value.activity.busy === 1 && value.activity.layouts === count, [hydration, layouts] as const)
        await dialog.locator(`.lum-canvas[data-scope-id="${dataTopic}"][aria-busy="false"]`).waitFor()
      }
      assert.equal(await throwNode.getByRole('button').count(), 2, 'the goal and its arrow; authored material adds no button')
      assert.equal(await dialog.locator(`[data-entry-id="${roadSafety.id}"]`).count(), 0)
      await selectBox(throwNode)
      await dialog.locator(`[data-selected-goal-id="${horizontalThrow.id}"]`).waitFor()
      assert.equal(await dialog.isVisible(), true, 'selecting a goal stays on the map')
      assert.deepEqual(writes, [])
    }
    if (width === 390) await centerGoal(dialog, assessment.title)
    await dialog.locator(`[data-entry-id="${examId}"]`).getByText('Prüfung aus „Themenübergreifende Prüfungen“').waitFor()
    if (width === 390) await centerGoal(dialog, memory.title)
    // The deck keeps its name on the unit board; the line below says what it offers there.
    await dialog.locator(`[data-entry-id="${memoryId}"]`).getByText(memory.title, { exact: true }).waitFor()
    await dialog.locator(`[data-entry-id="${memoryId}"]`).getByText('Lernkarten zu E.1 üben', { exact: true }).waitFor()
    await practice.waitFor()
    for (const resource of [memoryId, examId]) {
      if (width === 390) await centerGoal(dialog, resource === memoryId ? memory.title : assessment.title)
      const node = dialog.locator(`[data-entry-id="${resource}"]`)
      assert.equal(await node.evaluate(element => getComputedStyle(element).opacity), '1',
        'both resource labels remain readable while another goal is selected')
    }
    if (width === 390) await centerGoal(dialog, memory.title)
    await practice.focus()
    await page.keyboard.press('Enter')
    await dialog.waitFor({ state: 'hidden' })
    if (futureTopic) {
      await page.getByRole('heading', { name: 'Übung erledigt', exact: true }).waitFor()
      await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
      assert.deepEqual(writes, [], 'a completed non-due topic does not submit an empty or partial original-deck snapshot')
      const restored = await page.evaluate(({ learner, goal }) => JSON.parse(localStorage.getItem(`srs_state_${learner}_${goal}`)!), { learner: id.learner, goal: memoryId })
      assert.deepEqual(restored, srsState, 'loading a non-due subset preserves the complete state')
      // Issue #85: once every E.1 card is locked or verified, the topic has no released card instead of "practice done".
      lockedCardIds = ['e1-a', 'e1-b', 'e1-locked']
      await page.evaluate(nodeId => window.dispatchEvent(new CustomEvent('test-learner-update', { detail: { type: 'CLIENT_STATE_UPDATED', nodeId } })), memoryId)
      await page.getByRole('heading', { name: 'Noch keine Karte freigeschaltet', exact: true }).waitFor()
      assert.equal(await page.getByRole('heading', { name: 'Übung erledigt', exact: true }).count(), 0)
      await page.getByText('3 weitere Karten kommen dazu, sobald du ihre Lernziele geschafft hast.', { exact: true }).waitFor()
      assert.deepEqual(writes, [])
      await context.close()
      continue
    }
    await page.getByText('Karte 1 von 2', { exact: true }).waitFor()
    assert.equal(await page.getByText('E2 Frage', { exact: true }).count(), 0)
    await page.getByText('1 weitere Karte kommt dazu, sobald du ihr Lernziel geschafft hast.', { exact: true }).waitFor()
    await page.locator(`[data-goal-id="${memoryId}"]`).waitFor()
    assert.equal(await page.locator(`[data-goal-id="${memoryId}"] .lucide-check`).count(), 0,
      'a verified topic card must not complete the full phase memory goal')
    if (switchDuringSave) {
      await page.getByRole('button', { name: 'Antwort zeigen', exact: true }).click()
      await page.getByRole('button', { name: 'Gewusst', exact: true }).click()
      if (backgroundOverlap) {
        await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
        await page.getByRole('button', { name: 'Nächste Karte', exact: true }).click()
        await page.getByRole('button', { name: 'Antwort zeigen', exact: true }).click()
        await page.getByRole('button', { name: 'Gewusst', exact: true }).click()
      }
      await page.getByRole('button', { name: 'Zur Auswahl', exact: true }).click()
      await opener.click()
      await page.locator(`.lum-canvas[data-scope-id="${phaseId}"][aria-busy="false"]`).waitFor()
      assert.equal(await dialog.locator(`[data-entry-id="${energyTopicId}"]`).count(), 0)
      const energy = dialog.locator(`[data-entry-id="${energyId}"][data-entry-kind="goal"]`)
      assert.match(await energy.locator('.lum-node-meta').innerText(), /E\.2 Energie/u)
      assert.equal(await energy.getByRole('button').count(), 2, 'a single-goal section has the goal and its arrow, no practice shortcut')
      await dialog.getByRole('button', { name: /^Gesamten Lernkartenstapel üben: / }).click()
      await page.getByText(/Karte 1 von [12]/).waitFor()
      if (!await page.getByText('E2 Frage', { exact: true }).isVisible()) {
        await page.getByRole('button', { name: 'Nächste Karte', exact: true }).click()
      }
      await page.getByText('E2 Frage', { exact: true }).waitFor()
      assert.equal(getsDuringWrite, 0, 'the next topic reads after the previous topic save completes')
      await page.getByRole('button', { name: 'Antwort zeigen', exact: true }).click()
      const saved = page.waitForResponse(response => response.request().method() === 'PUT' && response.url().includes(`/client-state/${memoryId}`))
      await page.getByRole('button', { name: 'Gewusst', exact: true }).click()
      await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
      await saved
      assert.equal(writes.length, backgroundOverlap ? 3 : 2, 'background leave notification does not duplicate the foreground write')
      assert.equal(conflicts, 0, 'a topic switch keeps the shared original-deck revision')
      assert.equal(writes.at(-1)!.srsState['e2-a'].repetition, 2)
      assert.equal(Object.values(writes.at(-1)!.srsState).filter(card => card.repetition === 2).length, backgroundOverlap ? 3 : 2,
        'the second topic save retains the first topic rating and its own final rating')
      await context.close()
      continue
    }
    for (let card = 0; card < 2; card++) {
      await page.getByRole('button', { name: 'Antwort zeigen', exact: true }).click()
      await page.getByRole('button', { name: 'Gewusst', exact: true }).click()
      if (card === 0) await page.getByRole('button', { name: 'Nächste Karte', exact: true }).click()
    }
    await page.waitForFunction(({ learner, goal }) => localStorage.getItem(`srs_state_last_sync_${learner}_${goal}`)?.startsWith('2026-11-18T08:10:'), { learner: id.learner, goal: memoryId })
    assert(writes.length > 0)
    assert.deepEqual(writes.at(-1)!.srsState['e2-a'], outside, 'practicing E.1 preserves unrelated card state in the original deck')
    assert.deepEqual(writes.at(-1)!.srsState['e1-removed'], removed, 'a removed card is not practised and keeps its result')
    assert(writes.every(write => !Object.hasOwn(write.srsState, 'e1-locked')), 'a locked card is never part of a practice save')
    assert.equal(Object.keys(writes.at(-1)!.srsState).length, 4, 'topic persistence keeps the full original card state')
    for (const card of ['e1-a', 'e1-b']) {
      assert.equal(writes.at(-1)!.srsState[card].repetition, 2, 'the immediate batch save contains the final rating')
      assert((writes.at(-1)!.srsState[card].nextReview ?? 0) > Date.now())
    }
    await page.getByRole('button', { name: 'Zur Auswahl', exact: true }).click()
    await opener.click()
    await page.locator(`.lum-canvas[data-scope-id="${phaseId}"][aria-busy="false"]`).waitFor()
    assert.equal(await dialog.locator(`[data-entry-id="${memoryId}"]`).count(), 1)
    await dialog.getByRole('button', { name: /^Gesamten Lernkartenstapel üben: / }).click()
    await dialog.waitFor({ state: 'hidden' })
    // E.1 is now scheduled; the complete deck correctly offers the remaining E.2 card.
    await page.getByText('E2 Frage', { exact: true }).waitFor()
    const priorWrites = writes.length
    await page.getByRole('button', { name: 'Antwort zeigen', exact: true }).click()
    await Promise.all([
      page.waitForResponse(response => response.request().method() === 'PUT' && response.url().includes(`/client-state/${memoryId}`)),
      page.getByRole('button', { name: 'Gewusst', exact: true }).click(),
    ])
    await page.waitForFunction(({ learner, goal }) => {
      const stored = JSON.parse(localStorage.getItem(`srs_state_${learner}_${goal}`)!)
      return stored['e2-a']?.repetition === 2
    }, { learner: id.learner, goal: memoryId })
    assert(writes.length > priorWrites)
    assert.equal(writes.at(-1)!.srsState['e2-a'].repetition, 2, 'a one-card practice saves its own final rating')
    assert.equal(conflicts, 0)
    await page.getByRole('button', { name: 'Zur Auswahl', exact: true }).click()
    await opener.click()
    await page.locator(`.lum-canvas[data-scope-id="${phaseId}"][aria-busy="false"]`).waitFor()
    await dialog.locator(`[data-entry-id="${topicId}"] .lum-node-main`).dblclick()
    await page.locator(`.lum-canvas[data-scope-id="${topicId}"][aria-busy="false"]`).waitFor()
    await dialog.getByRole('button', { name: `Prüfung: ${assessment.title}`, exact: true }).click()
    await dialog.waitFor({ state: 'hidden' })
    await page.getByTestId('learner-current-goal').getByRole('heading', { name: assessment.title, exact: true }).waitFor()
    assert.equal(new URL(page.url()).pathname, `/learner/${examId}`, 'E.1 opens the single canonical assessment target')
    const history = page.getByRole('region', { name: 'Deine Prüfungsnachweise' })
    await history.getByText('Bestanden mit 18 von 25 Punkten (Bestehensgrenze 15)').waitFor()
    assert.equal(await history.locator('time').getAttribute('datetime'), '2026-11-17T08:00:00Z')
    assert.deepEqual(unexpected, [])
    assert.deepEqual(errors, [])
    await context.close()
  }
  console.log('Hessen Physics UI passed: ordinary goal selection without practice buttons, ELK/selection/active updates, keyboard/topic practice, original progress/state, complete deck, named assessment, desktop/mobile.')
} finally {
  await browser.close()
  await server.close()
  await rm(cacheDir, { recursive: true, force: true })
}
