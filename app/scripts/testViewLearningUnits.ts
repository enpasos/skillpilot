// SPDX-License-Identifier: Apache-2.0
// Learning units of a view (rule of 3 December 2026: every section that holds a regular target is a unit, in every
// view format; a learningUnit object of format 1.4 only adds authored facts): schema, the one projection into the
// course model against the shared fixture, the findings report with its levels, the unchanged unit validator on
// views, and one test per view rule (connected, opening, one place, family, coverage, label, promise) with its level.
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
import { checkViewLearningUnits, inProfileMergeOrder, projectSourceViewUnits } from './lib/viewLearningUnits'
import { collectViewLearningUnitFindings } from './lib/viewLearningUnitRules'
import { buildViewUnitFindingsReport } from './lib/viewUnitFindingsReport'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
export const VIEW_UNITS_FIXTURE = 'contracts/composition-view/v1.4/examples/units'
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
type View = Record<string, unknown> & { rootNodes: Node[]; viewId: string }
type Node = Record<string, unknown> & { kind: string; id?: string; goalId?: string; children?: Node[] }

const subject = read(`${VIEW_UNITS_FIXTURE}/subject.json`) as SkillLandscape
type ExpectedFinding = { level: number; rule: string; unitId: string; goalId?: string; merged?: true }
const expected = read(`${VIEW_UNITS_FIXTURE}/expected-units.json`) as {
  goals: Record<string, string>
  cases: Array<{ id: string; subject?: string; views: string[]; selections: string[]; statedCoverage: string | null; learningUnitCoverage: string
    targetsOutsideUnits: string[]; findings: ExpectedFinding[]; familyFindings?: ExpectedFinding[]
    units: Array<{ id: string; focusGoalId?: string; label: string; labelEn: string | null; declared: boolean; parentUnitId: string | null; order: number
      after: string[]; openingGoalId: string | null; ownGoalIds: string[]; preparationGoalIds: string[]; boardOrder: string; boardEdges: string[][] }> }>
  familyFindings: ExpectedFinding[]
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
// The view of format 1.2 declares nothing: its sections are units by rule.
const sek1 = read(`${VIEW_UNITS_FIXTURE}/units-sek1.view.json`) as View
const schema12 = ajv.compile(read('contracts/composition-view/v1.2/composition-view.schema.json'))
assert(schema12(sek1), `units-sek1: ${JSON.stringify(schema12.errors)}`)
for (const name of ['units-root-preparation-first', 'units-root-section-first', 'units-swap-gk', 'units-swap-lk']) {
  assert(schema12(read(`${VIEW_UNITS_FIXTURE}/${name}.view.json`)), `${name}: ${JSON.stringify(schema12.errors)}`)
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
const subjectOf = (fixture: { subject?: string }) => fixture.subject ? read(`${VIEW_UNITS_FIXTURE}/${fixture.subject}`) as SkillLandscape : subject
const project = (view: View, selection: string, source = subject) => projectSourceViewUnits(source, selectCompositionViewExtensions(view, selectionValue[selection]))
for (const fixture of expected.cases) {
  for (const selection of fixture.selections) {
    // A merged pair merges as the backend merges it: the Leistungskurs first.
    const sources = inProfileMergeOrder(fixture.views.map(file => read(`${VIEW_UNITS_FIXTURE}/${file}`) as View))
    const projections = sources.map(view => project(view, selection, subjectOf(fixture)))
    const projection: ViewUnitProjection = projections.length === 1 ? projections[0] : mergeViewUnitProjections(projections)
    const label = `${fixture.id} (${selection})`
    assert.deepEqual(projections.flatMap(item => item.findings).filter(finding => finding.level === 1), [], `${label}: no level 1 view finding`)
    assert.equal(projection.coverage, fixture.learningUnitCoverage, `${label}: derived coverage`)
    assert.equal(projection.statedCoverage ?? null, fixture.statedCoverage, `${label}: stated coverage`)
    assert.deepEqual(projection.goalIdsOutsideUnits, fixture.targetsOutsideUnits, `${label}: targets outside units`)
    const preparations = new Map<string, Set<string>>()
    for (const view of sources) for (const [unit, goals] of viewUnitPreparationPlacements(selectCompositionViewExtensions(view, selectionValue[selection]))) {
      preparations.set(unit, new Set([...preparations.get(unit) ?? [], ...goals]))
    }
    assert.deepEqual(projection.units.map(unit => ({
      id: unit.id, label: unit.label, labelEn: unit.labelEn ?? null, declared: !!unit.declaration, parentUnitId: unit.parentUnitId ?? null,
      order: unit.order, after: [...unit.after].sort(), openingGoalId: unit.openingGoalId ?? null, ownGoalIds: unit.ownGoalIds,
      preparationGoalIds: [...preparations.get(unit.id) ?? []].sort(),
    })), fixture.units.map(unit => ({ id: unit.id, label: unit.label, labelEn: unit.labelEn, declared: unit.declared,
      parentUnitId: unit.parentUnitId, order: unit.order, after: unit.after, openingGoalId: unit.openingGoalId,
      ownGoalIds: unit.ownGoalIds, preparationGoalIds: unit.preparationGoalIds })), `${label}: units`)
    // The focus of a unit is its structure goal; the goal the runtime marks for an unwrapped root stands for that root.
    assert.deepEqual(projection.units.map(unit => unit.goalId), fixture.units.map((unit, index) => unit.focusGoalId
      ?? (fixture.views.length === 1 ? `composition:${sources[0].viewId}:structure:${unit.id}` : projection.units[index]?.goalId)), `${label}: focus goals`)
  }
}

// 3. The unchanged unit validator on every configuration; R4 counts the view's targets. Its findings and the view
// rules' are the report with levels: none of level 1, levels 2 and 3 as the fixture lists them.
const check = checkViewLearningUnits([...Object.values(views()), sek1], canonical, graph)
assert.deepEqual(check.configurations.map(configuration => configuration.label), [
  'units-gk:absent+maximum', 'units-gk:basis', 'units-lk:absent+basis+maximum', 'units-sek1:absent+basis+maximum',
  'units-gk+units-lk:absent+basis+maximum'])
const caseOf = (configuration: string) => {
  const [viewIds, selections] = configuration.split(':')
  const id = viewIds.split('+').map(viewId => viewId.replace('units-', '')).join('+')
  return expected.cases.find(fixture => fixture.id === `${id}:${fixture.selections.join('+')}`
    && selections.split('+').every(selection => fixture.selections.includes(selection)))!
}
const findingKey = (finding: { level: number; rule: string; unitId?: string; goalId?: string; merged?: true }) =>
  JSON.stringify([finding.level, finding.rule, finding.unitId ?? null, finding.goalId ?? null, finding.merged ?? false])
for (const configuration of check.configurations) {
  const actual = check.report.filter(finding => finding.configuration === configuration.label).map(findingKey).sort()
  assert.deepEqual(actual, caseOf(configuration.label).findings.map(findingKey).sort(), `${configuration.label}: report findings`)
}
assert.deepEqual(check.report.filter(finding => !finding.configuration).map(findingKey).sort(), expected.familyFindings.map(findingKey).sort(),
  'rule 4 across the family')
assert.deepEqual(check.report.filter(finding => finding.level === 1), [], 'no level 1 finding')
// The cases with their own views and catalog: the unwrapped root (one unit through the goal the runtime marks, its opening by
// the rule of every section) and two merged views that place two sections the other way round. The merged units stay a forest:
// each unit keeps the parent of the first view, and a unit whose parent differs is a level 2 family finding (merged).
for (const fixture of expected.cases.filter(item => item.subject || item.familyFindings)) {
  const source = subjectOf(fixture)
  const own = checkViewLearningUnits(fixture.views.map(file => read(`${VIEW_UNITS_FIXTURE}/${file}`) as View), new Map([[source.landscapeId, source]]),
    new UnitGraph([source as never]))
  const configuration = `${fixture.views.map(file => file.replace('.view.json', '')).join('+')}:${fixture.selections.join('+')}`
  assert(own.configurations.some(item => item.label === configuration), `${fixture.id}: configuration ${configuration}`)
  assert.deepEqual(own.report.filter(finding => finding.configuration === configuration).map(findingKey).sort(), fixture.findings.map(findingKey).sort(),
    `${fixture.id}: report findings`)
  assert.deepEqual(own.report.filter(finding => !finding.configuration).map(findingKey).sort(), (fixture.familyFindings ?? []).map(findingKey).sort(),
    `${fixture.id}: rule 4 across its views`)
  assert.deepEqual(own.report.filter(finding => finding.level === 1), [], `${fixture.id}: no level 1 finding`)
}
// The merged pair names the unit and both of its parents; the comparison of the two single views reports the same difference.
// The pair merges as the backend merges it, the Leistungskurs first, whatever the order the views come in: the merged
// units keep the Leistungskurs parents (ganzes > b > a).
for (const names of [['units-swap-gk', 'units-swap-lk'], ['units-swap-lk', 'units-swap-gk']]) {
  const pair = checkViewLearningUnits(names.map(name => read(`${VIEW_UNITS_FIXTURE}/${name}.view.json`) as View), canonical, graph)
  assert.deepEqual(pair.report.filter(finding => finding.rule === 'family' && finding.configuration).map(finding => finding.message).sort(), [
    'Unit a has the parent b in units-swap-lk and the parent ganzes in units-swap-gk, which are merged for one learner; the merged units keep the parent b',
    'Unit b has the parent ganzes in units-swap-lk and the parent a in units-swap-gk, which are merged for one learner; the merged units keep the parent ganzes'],
  `the merged pair in the order ${names.join(', ')}`)
  const merged = pair.configurations.find(configuration => configuration.viewIds.length === 2)!.projection
  assert.deepEqual(merged.units.map(unit => `${unit.parentUnitId ?? '-'} > ${unit.id}`), ['- > ganzes', 'ganzes > b', 'b > a'],
    `the merged tree in the order ${names.join(', ')}`)
}
const swap = checkViewLearningUnits(['units-swap-gk', 'units-swap-lk'].map(name => read(`${VIEW_UNITS_FIXTURE}/${name}.view.json`) as View), canonical, graph)
assert.deepEqual(swap.report.filter(finding => finding.rule === 'family' && !finding.configuration && finding.merged).map(finding => finding.message).sort(), [
  'Unit a lies under ganzes in units-swap-gk and under ganzes / b in units-swap-lk, which are merged for one learner',
  'Unit b lies under ganzes / a in units-swap-gk and under ganzes in units-swap-lk, which are merged for one learner'])
// The report: per subject and view, the oversized units and the findings as rows.
const report = buildViewUnitFindingsReport(check, [...Object.values(views()), sek1].map(view => ({ viewId: view.viewId, subject: 'fixture',
  landscapeId: String(view.landscapeId), viewFormatVersion: String(view.viewFormatVersion) })), graph)
assert.deepEqual([report.subjects.length, report.subjects[0].views, report.subjects[0].units, report.subjects[0].unitsWithOpening,
  report.subjects[0].unitsAboveEight, report.subjects[0].findings.level1], [1, 3, 6 + 5 + 3, 3 + 3 + 1, 0, 0])
assert.deepEqual(report.findings['units-sek1:absent+basis+maximum'].filter(row => row[1] === 'boardOrder'),
  [[2, 'boardOrder', 'sek1', null, 'LU-E2', false]], 'the board of sek1 cannot be ordered: one level 2 finding of its unit')
const lkLedger = check.results.get('units-lk:absent+basis+maximum')!.ledgers[0]
assert.deepEqual([lkLedger.completeness, lkLedger.atomicGoals, lkLedger.ownedGoals], ['complete', 13, 13],
  'R4 counts the 13 targets of the Leistungskurs view, not the 16 atoms of the catalog')

// 4. One negative test per rule: the view rules of validate:composition-views and the unit rules of the validator.
const directory = mkdtempSync(join(tmpdir(), 'view-units-'))
const canonicalPath = join(directory, 'subject.json')
writeFileSync(canonicalPath, JSON.stringify(subject))
const ruleFindings = (sources: View[], path = canonicalPath) => collectViewLearningUnitFindings({
  views: sources.map(view => ({ path: `${view.viewId}.view.json`, view })), canonicalPath: () => path,
}).map(finding => `L${finding.level} ${finding.code} ${finding.viewId}`).sort()
/** What one list adds to another (`+`) and lacks of it (`-`), as multisets. */
const delta = (actual: string[], baseline: string[]) => {
  const left = [...baseline], added: string[] = []
  for (const item of actual) {
    const index = left.indexOf(item)
    if (index >= 0) left.splice(index, 1)
    else added.push(`+${item}`)
  }
  return [...added, ...left.map(item => `-${item}`)].sort()
}
// The fixture's own view rule findings (level 3: Größen der Bewegung and Werkstatt have no opening; the sections
// without a learningUnit object have no promise).
const baselineRules = ruleFindings(Object.values(views()))
/** The view rule findings a mutation adds to or removes from the fixture's own, each with its level. */
const viewRuleCodes = (sources: View[], path = canonicalPath) => delta(ruleFindings(sources, path), baselineRules)
/** The subject with extra goals, written beside the fixture's copy for the view rules. */
const subjectWith = (name: string, goals: Array<Record<string, unknown>>) => {
  const extended = { ...structuredClone(subject), goals: [...structuredClone(subject.goals), ...goals] } as SkillLandscape
  const path = join(directory, `${name}.json`)
  writeFileSync(path, JSON.stringify(extended))
  return { subject: extended, path }
}
const unitFindingCodes = (sources: View[]) => [...new Set(checkViewLearningUnits(sources, canonical, graph).unitFindings
  .map(finding => `${finding.code} ${finding.unitId ?? '-'}`))].sort()
const baselineUnits = unitFindingCodes(Object.values(views()))
/** The unit validator's findings a mutation adds to or removes from the fixture's own. */
const unitCodes = (sources: View[]) => delta(unitFindingCodes(sources), baselineUnits)
try {
  assert.deepEqual(baselineRules, ['L3 CPV-014 units-gk', 'L3 CPV-014 units-gk', 'L3 CPV-014 units-lk', 'L3 CPV-019 units-gk',
    'L3 CPV-019 units-gk', 'L3 CPV-019 units-gk', 'L3 CPV-019 units-lk', 'L3 CPV-019 units-lk'], 'The fixture has no level 1 or 2 view finding')
  assert.deepEqual(baselineUnits, ['LU-R1 bewegung-groessen', 'LU-R1 werkstatt'], 'The fixture\'s units without own task (LU-R1, level 3)')
  const mutated = (mutate: (sources: { gk: View; lk: View }) => void) => {
    const sources = views()
    mutate(sources)
    return Object.values(sources)
  }
  const negatives: Array<[string, (sources: { gk: View; lk: View }) => void, string[]]> = [
    // Rule 1 concerns declarations no longer: an undeclared section between two declared ones is a unit of its own.
    ['rule 1: a declared node under an undeclared section (a unit without promise; Kraft moves, rule 4)', ({ gk }) => {
      const mechanik = node(gk, 'mechanik')
      const kraft = node(gk, 'kraft')
      mechanik.children = mechanik.children!.map(child => child === kraft
        ? { kind: 'structure', id: 'zwischen', label: 'Zwischen', labelEn: 'Between', children: [kraft] } : child)
      mechanik.childOrder = { after: [{ unit: 'zwischen', after: 'bewegung' }] }
    }, ['+L2 CPV-017 units-lk', '+L2 CPV-017 units-lk', '+L3 CPV-019 units-gk']],
    ['rule 1: topmost declared nodes that are no siblings (a unit without promise; Kraft moves, rule 4)', ({ gk }) => {
      const mechanik = node(gk, 'mechanik'), fach = node(gk, 'fach'), kraft = node(gk, 'kraft')
      mechanik.children = mechanik.children!.filter(child => child !== kraft)
      delete mechanik.childOrder
      fach.children!.push({ kind: 'structure', id: 'anhang', label: 'Anhang', labelEn: 'Appendix', children: [kraft] })
    }, ['+L2 CPV-017 units-lk', '+L2 CPV-017 units-lk', '+L3 CPV-019 units-gk']],
    ['rule 2: an opening that is not the first child', ({ gk }) => {
      const bewegung = node(gk, 'bewegung')
      bewegung.children = [...bewegung.children!.slice(1, 2), bewegung.children![0], ...bewegung.children!.slice(2)]
    }, ['+L2 CPV-017 units-lk', '+L3 CPV-014 units-gk']],
    ['rule 2: a unit with own goals and no opening', ({ gk }) => {
      node(gk, 'kraft').children = node(gk, 'kraft').children!.filter(child => child.goalId !== G.O3)
    }, ['+L2 CPV-017 units-lk', '+L3 CPV-014 units-gk']],
    ['rule 2: two own orientation goals', ({ lk }) => {
      node(lk, 'kraft').children!.push({ kind: 'goalEntry', goalId: G.O2 })
      node(lk, 'bewegung').children = node(lk, 'bewegung').children!.filter(child => child.goalId !== G.O2)
    }, ['+L2 CPV-017 units-lk', '+L2 CPV-017 units-lk', '+L2 CPV-017 units-lk', '+L3 CPV-014 units-lk', '+L3 CPV-014 units-lk']],
    ['rule 2: a preparation before the opening (the authored first child, absent from the projected tree)', ({ gk }) => {
      const bewegung = node(gk, 'bewegung')
      const preparation = bewegung.children!.find(child => child.projectionRole === 'prerequisiteOnly')!
      bewegung.children = [preparation, ...bewegung.children!.filter(child => child !== preparation)]
    }, ['+L2 CPV-017 units-lk', '+L3 CPV-014 units-gk']],
    ['rule 2: a first-child canonicalSubtree that names the atomic orientation goal is the opening', ({ gk }) => {
      node(gk, 'bewegung').children![0] = { kind: 'canonicalSubtree', goalId: G.O2 }
    }, []],
    ['rule 3: a goal that is a target under two units (the only level 1 finding of a view)', ({ gk }) => {
      node(gk, 'kraft').children!.push({ kind: 'goalEntry', goalId: G.G1 })
    }, ['+L1 CPV-015 units-gk']],
    ['coverage: a complete statement holds once every section is a unit', ({ gk }) => {
      gk.learningUnitCoverage = 'complete'
    }, []],
    ['coverage: a complete statement with a target outside every section', ({ gk }) => {
      gk.learningUnitCoverage = 'complete'
      const fach = node(gk, 'fach'), werkstatt = node(gk, 'werkstatt')
      fach.children = fach.children!.filter(child => child !== werkstatt)
      gk.rootNodes.push(...werkstatt.children!)
    }, ['+L1 CPV-016 units-gk', '-L3 CPV-014 units-gk', '-L3 CPV-019 units-gk']],
    ['rule 4: labels differ on a shared node', ({ lk }) => {
      node(lk, 'bewegung').label = 'Bewegungen'
    }, ['+L2 CPV-017 units-lk']],
    ['rule 4: a goal owned by different units', ({ lk }) => {
      const bewegung = node(lk, 'bewegung'), mechanik = node(lk, 'mechanik')
      mechanik.children = mechanik.children!.filter(child => child.goalId !== G.G0)
      bewegung.children!.push({ kind: 'goalEntry', goalId: G.G0 })
    }, ['+L2 CPV-017 units-lk']],
    // A promise in one of two merged views only is a missing promise (level 3), no disagreement; the elective
    // Grundkurs Kraft above the new section still differs.
    ['rule 4: a merged pair that declares a shared node in one view only', ({ gk, lk }) => {
      for (const view of [gk, lk]) node(view, 'kraft').children = [{ kind: 'structure', id: 'kraft-inhalt', label: 'Inhalt', labelEn: 'Content',
        learningUnit: { promise: 'p', promiseEn: 'p', revision: '2026-12-01-v1' }, children: node(view, 'kraft').children! }]
      delete node(lk, 'kraft').learningUnit
    }, ['+L2 CPV-017 units-lk', '+L3 CPV-019 units-lk']],
    ['rule 4: a shared target owned by another unit in one view', ({ gk }) => {
      const mechanik = node(gk, 'mechanik')
      const g0 = mechanik.children!.find(child => child.goalId === G.G0)!
      mechanik.children = mechanik.children!.filter(child => child !== g0)
      node(gk, 'werkstatt').children!.push(g0)
    }, ['+L2 CPV-017 units-lk']],
    ['rule 4: shared declared siblings in a different relative order', ({ gk, lk }) => {
      for (const view of [gk, lk]) delete node(view, 'mechanik').childOrder
      const mechanik = node(lk, 'mechanik'), bewegung = node(lk, 'bewegung'), kraft = node(lk, 'kraft')
      mechanik.children = mechanik.children!.map(child => child === bewegung ? kraft : child === kraft ? bewegung : child)
    }, ['+L2 CPV-017 units-lk']],
    ['coverage: a complete statement without any declaration holds (three units without promise in each view)', ({ gk, lk }) => {
      for (const view of [gk, lk]) {
        view.learningUnitCoverage = 'complete'
        for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(view, id).learningUnit
      }
    }, [...Array(3).fill('+L3 CPV-019 units-gk'), ...Array(3).fill('+L3 CPV-019 units-lk')]],
    ['rule 4: an elective placement that holds more than the regular one (it would enter the merged base)', ({ gk }) => {
      const werkstatt = node(gk, 'werkstatt')
      node(gk, 'kraft').children!.push(...werkstatt.children!)
      node(gk, 'fach').children = node(gk, 'fach').children!.filter(child => child !== werkstatt)
    }, ['+L2 CPV-017 units-lk', '-L3 CPV-014 units-gk', '-L3 CPV-019 units-gk']],
    ['rule 4: a goal in another section in a view of another duration model', ({ lk }) => {
      lk.scope = { ...(lk.scope as Record<string, string>), durationModel: 'G8' }
      lk.learningUnitCoverage = 'partial'
      for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(lk, id).learningUnit
      const mechanik = node(lk, 'mechanik')
      const g0 = mechanik.children!.find(child => child.goalId === G.G0)!
      mechanik.children = mechanik.children!.filter(child => child !== g0)
      node(lk, 'fach').children!.push({ kind: 'structure', id: 'anhang', label: 'Anhang', labelEn: 'Appendix', children: [g0] })
    }, ['+L2 CPV-017 units-lk', '+L3 CPV-014 units-lk', ...Array(4).fill('+L3 CPV-019 units-lk')]],
    ['rule 4: another duration model that declares nothing places every goal alike', ({ lk }) => {
      lk.scope = { ...(lk.scope as Record<string, string>), durationModel: 'G8' }
      lk.learningUnitCoverage = 'partial'
      for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(lk, id).learningUnit
    }, Array(3).fill('+L3 CPV-019 units-lk')],
    ['rule 4: one format per family', ({ lk }) => {
      lk.viewFormatVersion = '1.2'
      lk.$schema = 'https://skillpilot.com/schemas/composition-view/v1.2/composition-view.schema.json'
      delete lk.electionGroups
      delete lk.learningUnitCoverage
      delete node(lk, 'kraft').extension
      for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(lk, id).learningUnit
    }, ['+L2 CPV-017 units-lk', ...Array(3).fill('+L3 CPV-019 units-lk')]],
    ['format: a declaration in a lower format', ({ gk, lk }) => {
      for (const view of [gk, lk]) view.viewFormatVersion = '1.3'
    }, ['+L1 CPV-012 units-gk', '+L1 CPV-012 units-gk', '+L1 CPV-012 units-lk', '+L1 CPV-012 units-lk']],
  ]
  for (const [what, mutate, codes] of negatives) {
    const actual = viewRuleCodes(mutated(mutate))
    if (process.env.SHOW_VIEW_RULES) console.log(what, JSON.stringify(actual))
    else assert.deepEqual(actual, codes, what)
  }

  // The unchanged validator on the projected views.
  assert.deepEqual(unitCodes(mutated(({ gk }) => {
    node(gk, 'kraft').children = node(gk, 'kraft').children!.filter(child => child.goalId !== G.T3)
  })), [`+LU-R1 kraft`], 'R1: own goals of a unit without its assessment')
  assert.deepEqual(unitCodes(mutated(({ gk }) => {
    const mechanik = node(gk, 'mechanik'), bewegung = node(gk, 'bewegung'), kraft = node(gk, 'kraft')
    mechanik.children = mechanik.children!.map(child => child === bewegung ? kraft : child === kraft ? bewegung : child)
    mechanik.childOrder = { after: [{ unit: 'bewegung', after: 'kraft' }] }
  }).slice(0, 1)), ['+LU-E2 mechanik', '+LU-E3 kraft'], 'E3 and E2: kraft needs bewegung, but the order puts it first')
  assert.deepEqual(unitCodes(mutated(({ gk }) => {
    node(gk, 'mechanik').childOrder = { after: [{ unit: 'bewegung', after: 'kraft' }] }
  }).slice(0, 1)), ['+LU-E2 mechanik', '+LU-E3 kraft', '+LU-ORDER bewegung'], 'An authored order against the tree order')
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
  assert.deepEqual(viewRuleCodes(overridden, choiceSubject.path), ['+L3 CPV-014 units-gk'], 'the base exposes a second opening in Bewegung')
  const choiceCheck = checkViewLearningUnits(overridden, new Map([[subject.landscapeId, choiceSubject.subject]]),
    new UnitGraph([choiceSubject.subject as never]))
  assert.deepEqual([...new Set(choiceCheck.viewFindings.filter(finding => finding.rule === 'opening' && finding.unitId === 'bewegung')
    .map(finding => finding.message.split(': ')[0]))], ['units-gk:basis', 'units-gk+units-lk:basis'],
    'only the configurations of the base (the view and its merged pair) break rule 2 in Bewegung')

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
  // A preparation placed only in the elective Grundkurs Kraft would enter the merged base (rule 4, level 2).
  assert.deepEqual(viewRuleCodes(viaSubtree(gk => node(gk, 'kraft').children!.push({ kind: 'goalEntry', goalId: G.P,
    projectionRole: 'prerequisiteOnly', acquisitionPlacement: true })), clusterSubject.path), ['+L2 CPV-017 units-lk'])

  // An undeclared root that the canonical root stands for keeps its node id: different root ids of two merged views
  // disagree (rule 4, level 2), and so does a G8 view whose root is the undeclared node Mechanik.
  const rootGoal = { id: 'b2f0c0de-0000-5000-8000-0000000000c1', type: 'cluster', title: 'Einheitenfach', description: 'Wurzel',
    weight: 1, contains: subject.goals.map(goal => goal.id), requires: [], tags: ['root'] }
  const rootSubject = subjectWith('root', [rootGoal])
  const twoRoots = mutated(({ gk, lk }) => { node(gk, 'fach').id = 'fach-gk'; node(lk, 'fach').id = 'fach-lk' })
  const rootMessages = collectViewLearningUnitFindings({ views: twoRoots.map(view => ({ path: `${view.viewId}.view.json`, view })),
    canonicalPath: () => rootSubject.path }).filter(finding => finding.level < 3).map(finding => `L${finding.level} ${finding.code} ${finding.message}`)
  const under = (unit: string, root: string) => [root, ...unit === 'mechanik' ? [] : ['mechanik'], ...unit === 'bewegung-groessen' ? ['bewegung'] : []].join(' / ')
  assert.deepEqual(rootMessages, ['L2 CPV-017 Unit mechanik differs between units-gk / units-lk in its declaration, labels, parent, opening or order',
    ...['mechanik', 'bewegung', 'bewegung-groessen', 'kraft'].map(unit => `L2 CPV-017 Unit ${unit} lies under ${under(unit, 'fach-gk')} `
      + `in units-gk and under ${under(unit, 'fach-lk')} in units-lk, which are merged for one learner`)], 'two merged views under different roots')
  const g8 = mutated(({ lk }) => {
    const mechanik = node(lk, 'mechanik')
    for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(lk, id).learningUnit
    Object.assign(lk, { viewId: 'units-lk-g8', learningUnitCoverage: 'partial', rootNodes: [{ ...mechanik, label: 'Einheitenfach' }],
      scope: { ...(lk.scope as Record<string, string>), durationModel: 'G8' } })
  })
  // The canonical root stands for the G8 root Mechanik: a root unit there, under Fach in the Grundkurs (rule 4, level 2).
  assert.deepEqual(viewRuleCodes(g8, rootSubject.path), ['+L2 CPV-017 units-lk-g8', '+L3 CPV-014 units-lk-g8',
    ...Array(4).fill('+L3 CPV-019 units-lk-g8'), '-L3 CPV-014 units-lk', '-L3 CPV-019 units-lk', '-L3 CPV-019 units-lk'], 'a G8 root')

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
      profileMergeKey: 'pair', courseProfile: (view.scope as Record<string, string>).courseProfile, projection: projectSourceViewUnits(subject, selectCompositionViewExtensions(view, value as ExtensionSelection)) }))
    assert.equal(compareViewUnitFamily(members).some(finding => /lies under/.test(finding.message)), differs, `wrapper under ${key}`)
  }

  // Without any declaration the sections are still the units: R4 finds no unowned target, the units are those of the fixture.
  const undeclared = mutated(({ gk, lk }) => {
    for (const view of [gk, lk]) {
      view.learningUnitCoverage = 'complete'
      for (const id of ['mechanik', 'bewegung', 'kraft']) delete node(view, id).learningUnit
    }
  })
  const undeclaredCheck = checkViewLearningUnits(undeclared, canonical, graph)
  assert.deepEqual(undeclaredCheck.unitFindings.filter(finding => finding.code === 'LU-R4-UNOWNED'), [], 'R4: every target has its unit')
  for (const configuration of undeclaredCheck.configurations) {
    const declared = check.configurations.find(other => other.label === configuration.label)!
    assert.deepEqual(configuration.projection.units.map(unit => [unit.id, unit.ownGoalIds]), declared.projection.units.map(unit => [unit.id, unit.ownGoalIds]),
      `${configuration.label}: the same units without declarations`)
  }
  // A declared root keeps its declaration and focus ID, also when its label is the canonical root's title.
  const rooted = structuredClone(subject)
  rooted.goals.push({ id: 'b2f0c0de-0000-5000-8000-00000000f0c4', type: 'cluster', title: 'Einheitenfach', description: 'Wurzel',
    weight: 1, contains: subject.goals.map(goal => goal.id), requires: [], tags: ['root'] } as never)
  const rootView = views().lk
  Object.assign(node(rootView, 'fach'), { learningUnit: { promise: 'Ich kenne das Fach.', promiseEn: 'I know the subject.', revision: '2026-12-01-v1' } })
  const rootProjection = projectSourceViewUnits(rooted, rootView)
  assert.deepEqual(rootProjection.units.map(unit => [unit.id, unit.goalId, unit.parentUnitId ?? null]), [
    ['fach', 'composition:units-lk:structure:fach', null], ['mechanik', 'composition:units-lk:structure:mechanik', 'fach'],
    ['bewegung', 'composition:units-lk:structure:bewegung', 'mechanik'],
    ['bewegung-groessen', 'composition:units-lk:structure:bewegung-groessen', 'bewegung'], ['kraft', 'composition:units-lk:structure:kraft', 'mechanik']])
  assert(rootProjection.units[0].declaration, 'the root keeps its declaration')
  assert.deepEqual(rootProjection.findings.filter(finding => finding.level < 3), [])
  // R4 counts the view's targets: against the catalog's atoms the complete Leistungskurs view would leave W and P unowned.
  const lkProjection = check.configurations.find(configuration => configuration.label === 'units-lk:absent+basis+maximum')!.projection
  const againstCatalog = validateLearningUnits([{ ...viewUnitsAsCourse(lkProjection), goals: [] }], graph, { viewProjection: true })
  assert.deepEqual(againstCatalog.findings.filter(finding => finding.code === 'LU-R4-UNOWNED').map(finding => finding.goalId).sort(), [G.P, G.W].sort())
} finally {
  rmSync(directory, { recursive: true, force: true })
}

console.log(`View learning units passed: schema 1.4 (${schemaNegatives.length} refusals), ${expected.cases.length} fixture cases, `
  + `${check.configurations.length} validated configurations, view rules with their levels (one place and coverage level 1), R1 and E3 on views.`)
