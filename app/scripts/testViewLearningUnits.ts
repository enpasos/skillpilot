// SPDX-License-Identifier: Apache-2.0
// Learning units declared on structure nodes of a view (composition view 1.4): schema, the one projection into
// the course model against the shared fixture, the unchanged unit validator on views, and one negative test per
// view rule (connected, opening, one place, family) and per coverage statement.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import type { SkillLandscape } from '../src/landscapeTypes'
import { selectCompositionViewExtensions, viewUnitPreparationPlacements, type ExtensionSelection } from '../src/utils/authoring/compositionViewLearningUnits'
import { compareViewUnitFamily, mergeViewUnitProjections, viewUnitsAsCourse, type ViewUnitProjection } from '../src/utils/compositionViewUnits'
import { UnitGraph, validateLearningUnits } from './lib/learningUnitContracts'
import { checkViewLearningUnits, projectSourceViewUnits } from './lib/viewLearningUnits'
import { collectViewLearningUnitFindings } from './lib/viewLearningUnitRules'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
export const VIEW_UNITS_FIXTURE = 'contracts/composition-view/v1.4/examples/units'
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
type View = Record<string, unknown> & { rootNodes: Node[]; viewId: string }
type Node = Record<string, unknown> & { kind: string; id?: string; goalId?: string; children?: Node[] }

const subject = read(`${VIEW_UNITS_FIXTURE}/subject.json`) as SkillLandscape
const expected = read(`${VIEW_UNITS_FIXTURE}/expected-units.json`) as {
  goals: Record<string, string>
  cases: Array<{ id: string; views: string[]; selections: string[]; learningUnitCoverage: string; targetsOutsideUnits: string[]
    units: Array<{ id: string; label: string; labelEn: string; parentUnitId: string | null; order: number; after: string[]
      openingGoalId: string; ownGoalIds: string[]; preparationGoalIds: string[]; boardEdges: string[][] }> }>
}
const G = expected.goals
const views = () => ({ gk: read(`${VIEW_UNITS_FIXTURE}/units-gk.view.json`) as View, lk: read(`${VIEW_UNITS_FIXTURE}/units-lk.view.json`) as View })
const selectionValue: Record<string, ExtensionSelection> = { absent: undefined, basis: [], maximum: 'maximum' }
const graph = new UnitGraph([subject as never])
const canonical = new Map([[subject.landscapeId, subject]])

// 1. Schema: format 1.4 is format 1.3 plus the declaration and the coverage statement.
const ajv = new Ajv2020({ allErrors: true, strict: false })
const schema14 = ajv.compile(read('contracts/composition-view/v1.4/composition-view.schema.json'))
const schema13 = ajv.compile(read('contracts/composition-view/v1.3/composition-view.schema.json'))
for (const view of Object.values(views())) {
  assert(schema14(view), `${view.viewId}: ${JSON.stringify(schema14.errors)}`)
  assert(!schema13(view), `${view.viewId}: format 1.3 refuses the declaration`)
}
const node = (view: View, id: string): Node => {
  const find = (nodes: Node[]): Node[] => nodes.flatMap(item => item.id === id ? [item] : find(item.children ?? []))
  return find(view.rootNodes)[0]
}
const schemaNegatives: Array<[string, (view: View) => void]> = [
  ['labelEn on a declared node', view => { delete node(view, 'bewegung').labelEn }],
  ['a lowercase slug id', view => { node(view, 'kraft').id = 'Kraft' }],
  ['the coverage statement', view => { delete view.learningUnitCoverage }],
  ['a closed declaration', view => { (node(view, 'mechanik').learningUnit as Record<string, unknown>).openingGoalId = G.O1 }],
  ['a dated revision', view => { (node(view, 'mechanik').learningUnit as Record<string, unknown>).revision = 'v1' }],
]
for (const [what, mutate] of schemaNegatives) {
  const view = views().gk
  mutate(view)
  assert(!schema14(view), `The 1.4 schema requires ${what}`)
}

// 2. The projection of each view, merged pair and stored choice equals the shared fixture.
const project = (view: View, selection: string) => projectSourceViewUnits(subject, selectCompositionViewExtensions(view, selectionValue[selection]))
for (const fixture of expected.cases) {
  for (const selection of fixture.selections) {
    const sources = fixture.views.map(file => read(`${VIEW_UNITS_FIXTURE}/${file}`) as View)
    const projections = sources.map(view => project(view, selection))
    const projection: ViewUnitProjection = projections.length === 1 ? projections[0] : mergeViewUnitProjections(projections)
    const label = `${fixture.id} (${selection})`
    assert.deepEqual(projections.flatMap(item => item.findings), [], `${label}: view rules`)
    assert.equal(projection.coverage, fixture.learningUnitCoverage, `${label}: coverage`)
    assert.deepEqual(projection.goalIdsOutsideUnits, fixture.targetsOutsideUnits, `${label}: targets outside units`)
    const preparations = new Map<string, Set<string>>()
    for (const view of sources) for (const [unit, goals] of viewUnitPreparationPlacements(selectCompositionViewExtensions(view, selectionValue[selection]))) {
      preparations.set(unit, new Set([...preparations.get(unit) ?? [], ...goals]))
    }
    assert.deepEqual(projection.units.map(unit => ({
      id: unit.id, label: unit.label, labelEn: unit.labelEn, parentUnitId: unit.parentUnitId ?? null, order: unit.order,
      after: [...unit.after].sort(), openingGoalId: unit.openingGoalId, ownGoalIds: unit.ownGoalIds,
      preparationGoalIds: [...preparations.get(unit.id) ?? []].sort(),
    })), fixture.units.map(unit => ({ id: unit.id, label: unit.label, labelEn: unit.labelEn, parentUnitId: unit.parentUnitId,
      order: unit.order, after: unit.after, openingGoalId: unit.openingGoalId, ownGoalIds: unit.ownGoalIds,
      preparationGoalIds: unit.preparationGoalIds })), `${label}: units`)
  }
}

// 3. The unchanged unit validator on every configuration; R4 counts the view's targets.
const check = checkViewLearningUnits(Object.values(views()), canonical, graph)
assert.deepEqual(check.configurations.map(configuration => configuration.label), [
  'units-gk:absent+maximum', 'units-gk:basis', 'units-lk:absent+basis+maximum', 'units-gk+units-lk:absent+basis+maximum'])
assert.deepEqual(check.viewFindings, [])
assert.deepEqual(check.unitFindings, [])
const lkLedger = check.results.get('units-lk:absent+basis+maximum')!.ledgers[0]
assert.deepEqual([lkLedger.completeness, lkLedger.atomicGoals, lkLedger.ownedGoals], ['complete', 13, 13],
  'R4 counts the 13 targets of the Leistungskurs view, not the 16 atoms of the catalog')

// 4. One negative test per rule: the view rules of validate:composition-views and the unit rules of the validator.
const directory = mkdtempSync(join(tmpdir(), 'view-units-'))
const canonicalPath = join(directory, 'subject.json')
writeFileSync(canonicalPath, JSON.stringify(subject))
const viewRuleCodes = (sources: View[], path = canonicalPath) => collectViewLearningUnitFindings({
  views: sources.map(view => ({ path: `${view.viewId}.view.json`, view })), canonicalPath: () => path,
}).map(finding => `${finding.code} ${finding.viewId}`).sort()
/** The subject with extra goals, written beside the fixture's copy for the view rules. */
const subjectWith = (name: string, goals: Array<Record<string, unknown>>) => {
  const extended = { ...structuredClone(subject), goals: [...structuredClone(subject.goals), ...goals] } as SkillLandscape
  const path = join(directory, `${name}.json`)
  writeFileSync(path, JSON.stringify(extended))
  return { subject: extended, path }
}
const unitCodes = (sources: View[]) => [...new Set(checkViewLearningUnits(sources, canonical, graph).unitFindings
  .map(finding => `${finding.code} ${finding.unitId ?? '-'}`))].sort()
try {
  assert.deepEqual(viewRuleCodes(Object.values(views())), [], 'The fixture passes the view rules')
  const mutated = (mutate: (sources: { gk: View; lk: View }) => void) => {
    const sources = views()
    mutate(sources)
    return Object.values(sources)
  }
  const negatives: Array<[string, (sources: { gk: View; lk: View }) => void, string[]]> = [
    ['rule 1: a declared node under an undeclared node of its unit', ({ gk }) => {
      const mechanik = node(gk, 'mechanik')
      const kraft = node(gk, 'kraft')
      mechanik.children = mechanik.children!.map(child => child === kraft
        ? { kind: 'structure', id: 'zwischen', label: 'Zwischen', labelEn: 'Between', children: [kraft] } : child)
      mechanik.childOrder = { after: [{ unit: 'zwischen', after: 'bewegung' }] }
    }, ['CPV-013 units-gk', 'CPV-017 units-lk', 'CPV-017 units-lk', 'CPV-017 units-lk']],
    ['rule 1: topmost declared nodes that are no siblings', ({ gk }) => {
      const mechanik = node(gk, 'mechanik'), fach = node(gk, 'fach'), kraft = node(gk, 'kraft')
      mechanik.children = mechanik.children!.filter(child => child !== kraft)
      delete mechanik.childOrder
      fach.children!.push({ kind: 'structure', id: 'anhang', label: 'Anhang', labelEn: 'Appendix', children: [kraft] })
    }, ['CPV-013 units-gk', 'CPV-017 units-lk', 'CPV-017 units-lk']],
    ['rule 2: an opening that is not the first child', ({ gk }) => {
      const bewegung = node(gk, 'bewegung')
      bewegung.children = [...bewegung.children!.slice(1, 2), bewegung.children![0], ...bewegung.children!.slice(2)]
    }, ['CPV-014 units-gk', 'CPV-017 units-lk']],
    ['rule 2: a unit with own goals and no opening', ({ gk }) => {
      node(gk, 'kraft').children = node(gk, 'kraft').children!.filter(child => child.goalId !== G.O3)
    }, ['CPV-014 units-gk', 'CPV-017 units-lk']],
    ['rule 2: two own orientation goals', ({ lk }) => {
      node(lk, 'kraft').children!.push({ kind: 'goalEntry', goalId: G.O2 })
      node(lk, 'bewegung').children = node(lk, 'bewegung').children!.filter(child => child.goalId !== G.O2)
    }, ['CPV-014 units-lk', 'CPV-014 units-lk', 'CPV-017 units-lk', 'CPV-017 units-lk', 'CPV-017 units-lk']],
    ['rule 2: a preparation before the opening (the authored first child, absent from the projected tree)', ({ gk }) => {
      const bewegung = node(gk, 'bewegung')
      const preparation = bewegung.children!.find(child => child.projectionRole === 'prerequisiteOnly')!
      bewegung.children = [preparation, ...bewegung.children!.filter(child => child !== preparation)]
    }, ['CPV-014 units-gk', 'CPV-017 units-lk']],
    ['rule 2: a first-child canonicalSubtree that names the atomic orientation goal is the opening', ({ gk }) => {
      node(gk, 'bewegung').children![0] = { kind: 'canonicalSubtree', goalId: G.O2 }
    }, []],
    ['rule 3: a goal that is a target under two declared nodes', ({ gk }) => {
      node(gk, 'kraft').children!.push({ kind: 'goalEntry', goalId: G.G1 })
    }, ['CPV-015 units-gk']],
    ['coverage: a complete statement with a target outside the units', ({ gk }) => {
      gk.learningUnitCoverage = 'complete'
    }, ['CPV-016 units-gk']],
    ['rule 4: labels differ on a shared node', ({ lk }) => {
      node(lk, 'bewegung').label = 'Bewegungen'
    }, ['CPV-017 units-lk']],
    ['rule 4: a goal owned by different units', ({ lk }) => {
      const bewegung = node(lk, 'bewegung'), mechanik = node(lk, 'mechanik')
      mechanik.children = mechanik.children!.filter(child => child.goalId !== G.G0)
      bewegung.children!.push({ kind: 'goalEntry', goalId: G.G0 })
    }, ['CPV-017 units-lk']],
    ['rule 4: a merged pair that declares a shared node in one view only', ({ gk, lk }) => {
      for (const view of [gk, lk]) node(view, 'kraft').children = [{ kind: 'structure', id: 'kraft-inhalt', label: 'Inhalt', labelEn: 'Content',
        learningUnit: { promise: 'p', promiseEn: 'p', revision: '2026-12-01-v1' }, children: node(view, 'kraft').children! }]
      delete node(lk, 'kraft').learningUnit
    }, ['CPV-013 units-lk', 'CPV-017 units-lk', 'CPV-017 units-lk', 'CPV-017 units-lk']],
    ['rule 4: a shared target owned by a unit in one view and outside every unit in the other', ({ gk }) => {
      const mechanik = node(gk, 'mechanik')
      const g0 = mechanik.children!.find(child => child.goalId === G.G0)!
      mechanik.children = mechanik.children!.filter(child => child !== g0)
      node(gk, 'werkstatt').children!.push(g0)
    }, ['CPV-017 units-lk']],
    ['rule 4: shared declared siblings in a different relative order', ({ gk, lk }) => {
      for (const view of [gk, lk]) delete node(view, 'mechanik').childOrder
      const mechanik = node(lk, 'mechanik'), bewegung = node(lk, 'bewegung'), kraft = node(lk, 'kraft')
      mechanik.children = mechanik.children!.map(child => child === bewegung ? kraft : child === kraft ? bewegung : child)
    }, ['CPV-017 units-lk']],
    ['coverage: a complete statement without any declaration', ({ gk, lk }) => {
      for (const view of [gk, lk]) {
        view.learningUnitCoverage = 'complete'
        for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(view, id).learningUnit
      }
    }, [...Array(12).fill('CPV-016 units-gk'), ...Array(13).fill('CPV-016 units-lk')]],
    ['rule 4: an elective placement that holds more than the regular one (it would enter the merged base)', ({ gk }) => {
      const werkstatt = node(gk, 'werkstatt')
      node(gk, 'kraft').children!.push(...werkstatt.children!)
      node(gk, 'fach').children = node(gk, 'fach').children!.filter(child => child !== werkstatt)
    }, ['CPV-017 units-lk']],
    ['rule 4: a stand-in that is not where the goal lies (another duration model)', ({ lk }) => {
      lk.scope = { ...(lk.scope as Record<string, string>), durationModel: 'G8' }
      lk.learningUnitCoverage = 'partial'
      for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(lk, id).learningUnit
      const mechanik = node(lk, 'mechanik')
      const g0 = mechanik.children!.find(child => child.goalId === G.G0)!
      mechanik.children = mechanik.children!.filter(child => child !== g0)
      node(lk, 'fach').children!.push({ kind: 'structure', id: 'anhang', label: 'Anhang', labelEn: 'Appendix', children: [g0] })
    }, ['CPV-017 units-lk']],
    ['rule 4: a stand-in where the goal lies (another duration model leaves the units undeclared)', ({ lk }) => {
      lk.scope = { ...(lk.scope as Record<string, string>), durationModel: 'G8' }
      lk.learningUnitCoverage = 'partial'
      for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(lk, id).learningUnit
    }, []],
    ['rule 4: one format per family', ({ lk }) => {
      lk.viewFormatVersion = '1.2'
      lk.$schema = 'https://skillpilot.com/schemas/composition-view/v1.2/composition-view.schema.json'
      delete lk.electionGroups
      delete lk.learningUnitCoverage
      delete node(lk, 'kraft').extension
      for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(lk, id).learningUnit
    }, ['CPV-017 units-lk']],
    ['format: a declaration in a lower format', ({ gk, lk }) => {
      for (const view of [gk, lk]) view.viewFormatVersion = '1.3'
    }, ['CPV-012 units-gk', 'CPV-012 units-gk', 'CPV-012 units-lk', 'CPV-012 units-lk']],
  ]
  for (const [what, mutate, codes] of negatives) {
    const actual = viewRuleCodes(mutated(mutate))
    if (process.env.SHOW_VIEW_RULES) console.log(what, JSON.stringify(actual))
    else assert.deepEqual(actual, codes, what)
  }

  // The unchanged validator on the projected views.
  assert.deepEqual(unitCodes(mutated(({ gk }) => {
    node(gk, 'bewegung').children = node(gk, 'bewegung').children!.filter(child => child.goalId !== G.T1)
  })), [`LU-R1 bewegung`], 'R1: own goals of a unit without its assessment')
  assert.deepEqual(unitCodes(mutated(({ gk }) => {
    const mechanik = node(gk, 'mechanik'), bewegung = node(gk, 'bewegung'), kraft = node(gk, 'kraft')
    mechanik.children = mechanik.children!.map(child => child === bewegung ? kraft : child === kraft ? bewegung : child)
    mechanik.childOrder = { after: [{ unit: 'bewegung', after: 'kraft' }] }
  }).slice(0, 1)), ['LU-E2 mechanik', 'LU-E3 kraft'], 'E3 and E2: kraft needs bewegung, but the order puts it first')
  assert.deepEqual(unitCodes(mutated(({ gk }) => {
    node(gk, 'mechanik').childOrder = { after: [{ unit: 'bewegung', after: 'kraft' }] }
  }).slice(0, 1)), ['LU-E2 mechanik', 'LU-E3 kraft', 'LU-ORDER bewegung'], 'An authored order against the tree order')
  // A stored choice that removes a preparation override must not expose a second opening (the base here).
  const orientationX = { id: 'b2f0c0de-0000-5000-8000-0000000000a1', type: 'atomic', title: 'Zweiter Einstieg', description: 'Zweiter Einstieg',
    weight: 1, contains: [], requires: [], semanticKind: 'orientation' }
  const clusterX = { id: 'b2f0c0de-0000-5000-8000-0000000000a2', type: 'cluster', title: 'Gruppe X', description: 'Gruppe X',
    weight: 1, contains: [orientationX.id], requires: [] }
  const choiceSubject = subjectWith('choice', [orientationX, clusterX])
  const overridden = mutated(({ gk }) => {
    node(gk, 'bewegung').children!.push({ kind: 'canonicalSubtree', goalId: clusterX.id })
    node(gk, 'fach').children!.push({ kind: 'structure', id: 'zusatz', label: 'Zusatz', labelEn: 'Addition',
      extension: { id: 'zusatz', groupId: 'wahlthemen', previouslyRegular: true },
      children: [{ kind: 'goalEntry', goalId: orientationX.id, projectionRole: 'prerequisiteOnly' }] })
  })
  assert.deepEqual(viewRuleCodes(overridden, choiceSubject.path), ['CPV-014 units-gk'], 'the base exposes a second opening in Bewegung')
  const choiceCheck = checkViewLearningUnits(overridden, new Map([[subject.landscapeId, choiceSubject.subject]]),
    new UnitGraph([choiceSubject.subject as never]))
  assert.deepEqual([...new Set(choiceCheck.viewFindings.filter(finding => finding.rule === 'opening').map(finding => finding.message.split(': ')[0]))],
    ['units-gk:basis'], 'only the configuration of the base breaks rule 2')

  // The subset rule compares atoms: Leistungskurs Kraft holds G3 through a canonical subtree, which equals the Grundkurs goal entry.
  const clusterK = { id: 'b2f0c0de-0000-5000-8000-0000000000b1', type: 'cluster', title: 'Kraftgruppe', description: 'Kraftgruppe',
    weight: 1, contains: [G.G3], requires: [] }
  const clusterSubject = subjectWith('cluster', [clusterK])
  const viaSubtree = (extra: (gk: View) => void) => mutated(({ gk, lk }) => {
    const kraft = node(lk, 'kraft')
    kraft.children = kraft.children!.map(child => child.goalId === G.G3 ? { kind: 'canonicalSubtree', goalId: clusterK.id } : child)
    extra(gk)
  })
  assert.deepEqual(viewRuleCodes(viaSubtree(() => undefined), clusterSubject.path), [], 'equal atoms, different references')
  // A preparation placed only in the elective Grundkurs Kraft would enter the merged base: refused.
  assert.deepEqual(viewRuleCodes(viaSubtree(gk => node(gk, 'kraft').children!.push({ kind: 'goalEntry', goalId: G.P,
    projectionRole: 'prerequisiteOnly', acquisitionPlacement: true })), clusterSubject.path), ['CPV-017 units-lk'])

  // An undeclared root that the canonical root stands for keeps its node id: different root ids of two merged views
  // are refused, and a G8 view whose root is the undeclared node Mechanik is a valid stand-in.
  const rootGoal = { id: 'b2f0c0de-0000-5000-8000-0000000000c1', type: 'cluster', title: 'Einheitenfach', description: 'Wurzel',
    weight: 1, contains: subject.goals.map(goal => goal.id), requires: [], tags: ['root'] }
  const rootSubject = subjectWith('root', [rootGoal])
  const twoRoots = mutated(({ gk, lk }) => { node(gk, 'fach').id = 'fach-gk'; node(lk, 'fach').id = 'fach-lk' })
  const rootMessages = collectViewLearningUnitFindings({ views: twoRoots.map(view => ({ path: `${view.viewId}.view.json`, view })),
    canonicalPath: () => rootSubject.path }).map(finding => `${finding.code} ${finding.message}`)
  assert.deepEqual(rootMessages, ['mechanik', 'bewegung', 'kraft'].map(unit => `CPV-017 Unit ${unit} lies under fach-gk${unit === 'mechanik' ? '' : ' / mechanik'} `
    + `in units-gk and under fach-lk${unit === 'mechanik' ? '' : ' / mechanik'} in units-lk, which are merged for one learner`), 'two merged views under different roots')
  const g8 = mutated(({ lk }) => {
    const mechanik = node(lk, 'mechanik')
    for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(lk, id).learningUnit
    Object.assign(lk, { viewId: 'units-lk-g8', learningUnitCoverage: 'partial', rootNodes: [{ ...mechanik, label: 'Einheitenfach' }],
      scope: { ...(lk.scope as Record<string, string>), durationModel: 'G8' } })
  })
  assert.deepEqual(viewRuleCodes(g8, rootSubject.path), [], 'a G8 root stand-in')

  // An extension on a wrapper around a declared unit in one of two merged views: the unit would stand under two parents
  // in the merged tree. The family rule refuses it on the authored views, whichever choice a learner stores.
  const wrapped = mutated(({ gk }) => {
    // The review's case: the Grundkurs extension moves from Kraft to a wrapper around Mechanik.
    delete node(gk, 'kraft').extension
    const fach = node(gk, 'fach'), mechanik = node(gk, 'mechanik')
    fach.children = fach.children!.map(child => child === mechanik ? { kind: 'structure', id: 'mechanik-wahl', label: 'Mechanik (Wahl)',
      labelEn: 'Mechanics (elective)', extension: { id: 'mechanik-wahl', groupId: 'wahlthemen', previouslyRegular: true }, children: [mechanik] } : child)
  })
  const wrappedCheck = checkViewLearningUnits(wrapped, canonical, graph)
  assert(wrappedCheck.viewFindings.some(finding => finding.rule === 'family' && /lies under/.test(finding.message)),
    'the authored views are refused for every stored choice')
  // Per choice: with the wrapper kept (absent, maximum) the two placements differ; at basis Grundkurs has no Mechanik at all.
  for (const [key, value, differs] of [['absent', undefined, true], ['basis', [], false], ['maximum', 'maximum', true]] as const) {
    const members = wrapped.map(view => ({ viewId: String(view.viewId), landscapeId: String(view.landscapeId), viewFormatVersion: '1.4',
      profileMergeKey: 'pair', projection: projectSourceViewUnits(subject, selectCompositionViewExtensions(view, value as ExtensionSelection)) }))
    assert.equal(compareViewUnitFamily(members).some(finding => /lies under/.test(finding.message)), differs, `wrapper under ${key}`)
  }

  // A complete statement without declarations reaches R4: every target of the view is unowned.
  const undeclared = mutated(({ gk, lk }) => {
    for (const view of [gk, lk]) {
      view.learningUnitCoverage = 'complete'
      for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(view, id).learningUnit
    }
  })
  const undeclaredCheck = checkViewLearningUnits(undeclared, canonical, graph)
  // R4 runs per stored choice on that choice's targets: 12 with Kraft (absent, maximum), 9 without it (basis).
  const unownedIn = (configuration: string) => undeclaredCheck.unitFindings.filter(finding => finding.code === 'LU-R4-UNOWNED'
    && finding.configuration === configuration).length
  assert.equal(unownedIn('units-gk:absent+maximum'), 12, 'R4 reports each of the 12 targets of the Grundkurs view with Kraft')
  assert.equal(unownedIn('units-gk:basis'), 9, 'R4 reports each of the 9 targets of the Grundkurs base')
  // A declared root keeps its declaration and focus ID, also when its label is the canonical root's title.
  const rooted = structuredClone(subject)
  rooted.goals.push({ id: 'b2f0c0de-0000-5000-8000-00000000f0c4', type: 'cluster', title: 'Einheitenfach', description: 'Wurzel',
    weight: 1, contains: subject.goals.map(goal => goal.id), requires: [], tags: ['root'] } as never)
  const rootView = views().lk
  Object.assign(node(rootView, 'fach'), { learningUnit: { promise: 'Ich kenne das Fach.', promiseEn: 'I know the subject.', revision: '2026-12-01-v1' } })
  const rootProjection = projectSourceViewUnits(rooted, rootView)
  assert.deepEqual(rootProjection.units.map(unit => [unit.id, unit.goalId, unit.parentUnitId ?? null]), [
    ['fach', 'composition:units-lk:structure:fach', null], ['mechanik', 'composition:units-lk:structure:mechanik', 'fach'],
    ['bewegung', 'composition:units-lk:structure:bewegung', 'mechanik'], ['kraft', 'composition:units-lk:structure:kraft', 'mechanik']])
  assert.deepEqual(rootProjection.findings, [])
  // R4 counts the view's targets: against the catalog's atoms the complete Leistungskurs view would leave W and P unowned.
  const lkProjection = check.configurations.find(configuration => configuration.label === 'units-lk:absent+basis+maximum')!.projection
  const againstCatalog = validateLearningUnits([{ ...viewUnitsAsCourse(lkProjection), goals: [] }], graph, { viewProjection: true })
  assert.deepEqual(againstCatalog.findings.filter(finding => finding.code === 'LU-R4-UNOWNED').map(finding => finding.goalId).sort(), [G.P, G.W].sort())
} finally {
  rmSync(directory, { recursive: true, force: true })
}

console.log(`View learning units passed: schema 1.4 (${schemaNegatives.length} refusals), ${expected.cases.length} fixture cases, `
  + `${check.configurations.length} validated configurations, view rules 1 to 4 and coverage with negative tests, R1 and E3 on views.`)
