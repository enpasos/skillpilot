// SPDX-License-Identifier: Apache-2.0
// Conformance of the learning-unit validator: shared fixtures, runtime schema, goal kinds, review binding and CLI contract.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import {
  LEGACY_LEARNING_UNIT_DECLARATIONS, UnitGraph, assessmentReviewRevisions, validateLearningUnits, validateOfferedScopes,
  type UnitFinding, type UnitGraphGoal, type UnitGraphLandscape,
} from './lib/learningUnitContracts'
import { catalogUnitsAsCourse, courseModelOf, projectCatalogLearningUnits, withCatalogLearningUnits } from '../src/utils/catalogLearningUnits'
import { convertCourseUnitsToClusters } from './lib/courseUnitsOnClusters'
import { assertNoCatalogLearningUnits, UnsupportedCatalogLearningUnitError } from '../src/utils/legacyCurriculumFormats'
import { deriveRecognition } from './lib/learningUnitRecognition'
import { deriveBoardOrder, type BoardOrderNode } from '../src/utils/boardOrder'
import { assertLearningUnitAssessmentReview, readLearningUnitAssessmentSource } from './lib/learningUnitAssessmentSource'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const json = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
export const learningUnitFixturePath = 'contracts/curriculum-package/v1.2/fixtures/learning-units/cases.json'

interface ExpectedFinding { code: string; unitId?: string; goalId?: string }
interface RecognitionState { explicit: string[]; recognized: string[]; complete: string[]; unavailable?: string[] }
interface FixtureCase {
  id: string
  landscapes: UnitGraphLandscape[]
  recognition?: RecognitionState[]
  offered?: { id: string; landscapeId: string; seedTargetGoalIds: string[]; targetGoalIds: string[]; members: string[] }[]
  expect: {
    valid: boolean
    findings: ExpectedFinding[]
    offeredFindings?: ExpectedFinding[]
    units?: Record<string, { valid?: boolean; totalScope?: number; goalsWithoutReviewedCoverage?: string[] }>
    ledgers?: Record<string, { atomicGoals: number; ownedGoals: number }>
  }
}

const signature = (finding: ExpectedFinding | UnitFinding): string =>
  [finding.code, finding.unitId ?? '-', finding.goalId ?? '-'].join(' ')
const expectFindings = (caseId: string, actual: UnitFinding[], expected: ExpectedFinding[], label: string) => {
  // An expected entry pins only the fields it names.
  const project = (finding: UnitFinding, pattern: ExpectedFinding): string => signature({
    code: finding.code, unitId: 'unitId' in pattern ? finding.unitId : undefined,
    goalId: 'goalId' in pattern ? finding.goalId : undefined,
  })
  const remaining = [...actual]
  for (const pattern of expected) {
    const index = remaining.findIndex((finding) => project(finding, pattern) === signature(pattern))
    assert.notEqual(index, -1, `${caseId}: missing ${label} ${signature(pattern)}; got ${actual.map(signature).join(' | ') || 'none'}`)
    remaining.splice(index, 1)
  }
  assert.deepEqual(remaining.map(signature), [], `${caseId}: unexpected ${label}`)
}

const fixtures = json(learningUnitFixturePath) as { cases: FixtureCase[] }
assert.equal(new Set(fixtures.cases.map(({ id }) => id)).size, fixtures.cases.length, 'Fixture case IDs must be unique')
const coveredCodes = new Set<string>()
for (const fixture of fixtures.cases) {
  const graph = new UnitGraph(fixture.landscapes)
  const result = validateLearningUnits(fixture.landscapes, graph)
  expectFindings(fixture.id, result.findings, fixture.expect.findings, 'finding')
  assert.equal(fixture.expect.valid, fixture.expect.findings.length === 0, `${fixture.id}: expect.valid must mirror expect.findings`)
  if (fixture.expect.units) {
    if (Object.keys(fixture.expect.units).length === 0) assert.deepEqual(result.units, [], `${fixture.id}: no unit expected`)
    for (const [unitId, expected] of Object.entries(fixture.expect.units)) {
      const unit = result.units.find((summary) => summary.unitId === unitId)
      assert(unit, `${fixture.id}: missing unit summary ${unitId}`)
      if (expected.valid !== undefined) assert.equal(unit.structurallyValid, expected.valid, `${fixture.id}/${unitId}: validity`)
      if (expected.totalScope !== undefined) assert.equal(unit.totalScope, expected.totalScope, `${fixture.id}/${unitId}: total scope`)
      if (expected.goalsWithoutReviewedCoverage) {
        assert.deepEqual(unit.goalsWithoutReviewedCoverage, expected.goalsWithoutReviewedCoverage, `${fixture.id}/${unitId}: reviewed coverage`)
      }
    }
  }
  // A unit is valid exactly when no finding names it.
  for (const unit of result.units) {
    const named = result.findings.some((finding) => finding.landscapeId === unit.landscapeId && finding.unitId === unit.unitId)
    assert.equal(unit.structurallyValid, !named, `${fixture.id}/${unit.unitId}: validity must follow the findings`)
  }
  if (fixture.expect.ledgers) {
    assert.deepEqual(result.ledgers.map((ledger) => ledger.landscapeId).sort(), Object.keys(fixture.expect.ledgers).sort(),
      `${fixture.id}: landscapes with learning units`)
    for (const [landscapeId, expected] of Object.entries(fixture.expect.ledgers)) {
      const ledger = result.ledgers.find((entry) => entry.landscapeId === landscapeId)!
      assert.equal(ledger.atomicGoals, expected.atomicGoals, `${fixture.id}/${landscapeId}: atomic goals`)
      assert.equal(ledger.ownedGoals, expected.ownedGoals, `${fixture.id}/${landscapeId}: owned goals`)
      const unowned = Object.values(ledger.unownedGoals).reduce((sum, count) => sum + count, 0)
      assert.equal(unowned, expected.atomicGoals - expected.ownedGoals, `${fixture.id}/${landscapeId}: unowned goals`)
    }
  }
  const offeredFindings = fixture.offered ? validateOfferedScopes(result.catalogs, graph, fixture.offered.map((membership) => ({
    ...membership, seedTargetGoalIds: new Set(membership.seedTargetGoalIds), targetGoalIds: new Set(membership.targetGoalIds),
  }))) : []
  expectFindings(fixture.id, offeredFindings, fixture.expect.offeredFindings ?? [], 'offered finding')
  for (const finding of [...result.findings, ...offeredFindings]) coveredCodes.add(finding.code)
  if (fixture.recognition) checkRecognitionStates(fixture, graph, result)
}

// Recognition (Graph Definition §13): the reference evaluation against every learner state a case lists.
function checkRecognitionStates(fixture: FixtureCase, graph: UnitGraph, result: ReturnType<typeof validateLearningUnits>) {
  const sortedIds = (values: string[]) => [...values].sort()
  const baseline = deriveRecognition(graph, result, new Set())
  for (const unit of baseline.units) {
    // Another implementation may read eligibility from the case instead of validating the unit itself.
    const expected = fixture.expect.units?.[unit.unitId]
    assert(expected?.valid === false || (expected?.valid === true && expected.goalsWithoutReviewedCoverage),
      `${fixture.id}/${unit.unitId}: a case with recognition states validity and reviewed coverage of each unit`)
    assert.equal(unit.eligible, expected!.valid === true && expected!.goalsWithoutReviewedCoverage!.length === 0,
      `${fixture.id}/${unit.unitId}: eligibility follows validity and complete reviewed coverage`)
  }
  for (const state of fixture.recognition!) {
    const label = `${fixture.id} [${state.explicit.join(', ')}]`
    const explicit = new Set(state.explicit.map((goalId) => graph.resolve(goalId, fixture.landscapes[0].landscapeId)))
    const derived = deriveRecognition(graph, result, explicit)
    assert.deepEqual(sortedIds(derived.effective.filter((key) => !explicit.has(key)).map(idOfKey)), state.recognized, `${label}: recognized goals`)
    assert.deepEqual(sortedIds(derived.units.filter((unit) => unit.complete === true).map((unit) => unit.unitId)), state.complete, `${label}: complete units`)
    assert.deepEqual(sortedIds(derived.units.filter((unit) => unit.complete === null).map((unit) => unit.unitId)), state.unavailable ?? [], `${label}: unavailable units`)
  }
}
function idOfKey(key: string): string { return key.slice(key.indexOf(':') + 1) }

// Invariants of the set formula over every learner state of every small case:
// recognition never touches explicit, assessment or memory goals or foreign goals,
// an ineligible unit recognizes nothing, and more explicit results never shrink
// effective mastery or undo a completed unit.
for (const fixture of fixtures.cases) {
  const graph = new UnitGraph(fixture.landscapes)
  const result = validateLearningUnits(fixture.landscapes, graph)
  const atoms = fixture.landscapes.flatMap((landscape) => graph.atomicKeys(landscape.landscapeId))
  if (atoms.length > 10 || result.catalogs.length === 0) continue
  const owned = new Map<string, Set<string>>(result.catalogs.flatMap((catalog) => catalog.units.map((unit) =>
    [`${catalog.landscapeId}:${unit.id}`, new Set(unit.ownGoalIds.map((goalId) => `${catalog.landscapeId}:${goalId}`))])))
  const states = Array.from({ length: 2 ** atoms.length }, (_, mask) => {
    const explicit = new Set(atoms.filter((_, bit) => mask & (1 << bit)))
    return { explicit, derived: deriveRecognition(graph, result, explicit) }
  })
  for (const [mask, { explicit, derived }] of states.entries()) {
    const label = `${fixture.id} [${[...explicit].map(idOfKey).join(', ')}]`
    for (const unit of derived.units) {
      const unitKey = `${unit.landscapeId}:${unit.unitId}`
      if (!unit.eligible) assert.deepEqual(unit.recognized, [], `${label}/${unit.unitId}: an ineligible unit recognizes nothing`)
      for (const goalId of unit.recognized) {
        const key = `${unit.landscapeId}:${goalId}`
        assert(owned.get(unitKey)!.has(key), `${label}/${unit.unitId}: ${goalId} is not an own goal`)
        assert(!explicit.has(key), `${label}/${unit.unitId}: ${goalId} is explicit`)
        assert(!['assessment', 'memory'].includes(graph.kind(key)), `${label}/${unit.unitId}: ${goalId} is protected`)
      }
    }
    const effective = new Set(derived.effective)
    for (const key of explicit) assert(effective.has(key), `${label}: explicit results are effective`)
    for (let bit = 0; bit < atoms.length; bit++) {
      if (mask & (1 << bit)) continue
      const larger = states[mask | (1 << bit)].derived
      const largerEffective = new Set(larger.effective)
      for (const key of effective) assert(largerEffective.has(key), `${label} + ${idOfKey(atoms[bit])}: ${idOfKey(key)} stays effective`)
      for (const unit of derived.units.filter((candidate) => candidate.complete === true)) {
        const after = larger.units.find((candidate) => candidate.landscapeId === unit.landscapeId && candidate.unitId === unit.unitId)!
        assert.equal(after.complete, true, `${label} + ${idOfKey(atoms[bit])}: ${unit.unitId} stays complete`)
      }
    }
  }
}
// Declared order of sibling units (`after`): a field of the runtime landscape, which package
// contract 1.2 and its shared fixtures do not carry. Every unit owns one assessment Q<id>;
// `demand` names, per unit, the units whose assessment its own assessment requires.
{
  const orderUnit = (id: string, extra: Record<string, unknown> = {}) => ({ id, kind: 'learningUnit', label: `Einheit ${id}`,
    labelEn: `Unit ${id}`, promise: 'Ich kann es.', promiseEn: 'I can do it.', revision: '2026-11-30-v1', ...extra })
  const orderFindings = (programUnits: Record<string, unknown>[], demand: Record<string, string[]> = {}): UnitFinding[] => {
    const learning = programUnits.filter((unit) => unit.kind === 'learningUnit').map((unit) => String(unit.id))
    const landscape: UnitGraphLandscape = { landscapeId: 'L', learningUnitCoverage: 'complete', programUnits,
      goals: learning.map((id) => ({ id: `Q${id}`, nodeKind: 'exam', requires: (demand[id] ?? []).map((other) => `Q${other}`) })),
      goalPlacements: learning.map((id) => ({ goalId: `Q${id}`, unitId: id, relation: 'own' })) }
    const result = validateLearningUnits([landscape], new UnitGraph([landscape]))
    for (const finding of result.findings) coveredCodes.add(finding.code)
    for (const unit of result.units) assert.equal(unit.structurallyValid, !result.findings.some((finding) => finding.unitId === unit.unitId))
    return result.findings
  }
  const lines = (findings: UnitFinding[]) => findings.map((finding) => `${finding.code} ${finding.unitId ?? '-'}: ${finding.message}`)
  const expectOrder = (label: string, findings: UnitFinding[], expected: [string, string | undefined, RegExp][]) => {
    assert.equal(findings.length, expected.length, `${label}: ${lines(findings).join(' | ') || 'no finding'}`)
    for (const [code, unitId, message] of expected) {
      assert(findings.some((finding) => finding.code === code && finding.unitId === unitId && message.test(finding.message)),
        `${label}: missing ${code} ${unitId} ${message}; got ${lines(findings).join(' | ') || 'no finding'}`)
    }
  }
  // The Product Owner's example (30 November 2026): b and c require a, c requires b; B after A, C after B.
  const a = orderUnit('a', { order: 0 }), b = orderUnit('b', { order: 1, after: ['a'] }), c = orderUnit('c', { order: 2, after: ['b'] })
  expectOrder('a declared chain covering every demand', orderFindings([a, b, c], { b: ['a'], c: ['a', 'b'] }), [])
  expectOrder('an order step without demand of its own', orderFindings([a, b, c], { c: ['a'] }), [])
  expectOrder('siblings without a declared order keep the legacy behavior', orderFindings(
    [orderUnit('a', { order: 0 }), orderUnit('b', { order: 1 })], { a: ['b'] }), [])
  const part = orderUnit('p', { order: 0 }), x = orderUnit('x', { order: 1, after: ['p'] })
  const k1 = orderUnit('k1', { parentUnitId: 'p', order: 0 }), k2 = orderUnit('k2', { parentUnitId: 'p', order: 1, after: ['k1'] })
  expectOrder('nested siblings and top-level siblings each carry their own order', orderFindings([part, x, k1, k2], { k2: ['k1'], x: ['k1'] }), [])
  // Each failure kind of the declaration.
  expectOrder('an empty after', orderFindings([a, { ...b, after: [] }]), [['LU-ORDER', 'b', /non-empty list/u]])
  expectOrder('an after that is no list', orderFindings([a, { ...b, after: 'a' }]), [['LU-ORDER', 'b', /non-empty list/u]])
  expectOrder('an unknown unit', orderFindings([a, { ...b, after: ['z'] }]), [['LU-ORDER', 'b', /z is not a learning unit/u]])
  expectOrder('a unit after a calendar unit', orderFindings([a, { ...b, after: ['y5'] }, { id: 'y5', kind: 'year', label: 'J5', order: 5 }]),
    [['LU-ORDER', 'b', /y5 is not a learning unit/u]])
  expectOrder('a unit after itself', orderFindings([a, { ...b, after: ['b'] }]), [['LU-ORDER', 'b', /after itself/u]])
  expectOrder('a duplicate entry', orderFindings([a, { ...b, after: ['a', 'a'] }]), [['LU-ORDER', 'b', /more than once/u]])
  expectOrder('units that are no siblings', orderFindings([part, k1, { ...k2, after: ['k1', 'p'] }]),
    [['LU-ORDER', 'k2', /k2 after p: the two units are not siblings/u]])
  expectOrder('a cycle', orderFindings([{ ...a, after: ['c'] }, b, c]), [['LU-ORDER', 'a', /a after c: order 0 does not come after order 2/u],
    ['LU-ORDER', 'a', /cycle/u], ['LU-ORDER', 'b', /cycle/u], ['LU-ORDER', 'c', /cycle/u]])
  expectOrder('a transitively redundant entry (E4)', orderFindings([a, b, { ...c, after: ['b', 'a'] }]),
    [['LU-ORDER', 'c', /c after a: already follows through b \(rule E4\)/u]])
  expectOrder('an order missing on one end', orderFindings([orderUnit('a'), b]), [['LU-ORDER', 'b', /both units need an integer order/u]])
  expectOrder('an order that contradicts after', orderFindings([{ ...a, order: 5 }, b]), [['LU-ORDER', 'b', /order 1 does not come after order 5/u]])
  // E3 against the actual demand between the siblings.
  expectOrder('demand against the declared order', orderFindings([a, b], { a: ['b'] }),
    [['LU-E3', 'a', /a needs b \(1 atomic edge\(s\), e\.g\. Qa requires Qb\), but b comes after a in the declared order/u],
      ['LU-E2', 'a', /board of the top-level units has a cycle a -> b -> a: a before b \(declared after\), b before a \(Qa requires Qb\) \(rule E2\)/u]])
  expectOrder('demand the declared order does not cover', orderFindings([a, orderUnit('b', { order: 1 }), orderUnit('c', { order: 2, after: ['a'] })],
    { b: ['a'] }), [['LU-E3', 'b', /the declared order does not put b after a/u]])
  expectOrder('demand into a nested sibling is demand on its parent', orderFindings([part, orderUnit('x', { order: 1 }), k1, k2, orderUnit('y', { order: 2, after: ['x'] })],
    { k2: ['k1'], x: ['k1'] }), [['LU-E3', 'x', /x needs p \(1 atomic edge\(s\), e\.g\. Qx requires Qk1\)/u]])
  // The order of a board (rule E2): declared order, lifted demand and the opening rule together are acyclic.
  // `own` names the goals of each unit, `requires` their prerequisites; a goal listed in `openings` is an orientation.
  const boardFindings = (programUnits: Record<string, unknown>[], own: Record<string, string[]>, requires: Record<string, string[]> = {},
    openings: string[] = []): UnitFinding[] => {
    const landscape: UnitGraphLandscape = { landscapeId: 'L', learningUnitCoverage: 'complete', programUnits,
      goals: Object.values(own).flat().map((id) => ({ id, requires: requires[id] ?? [],
        ...(openings.includes(id) ? { semanticKind: 'orientation' } : { nodeKind: 'exam' }) })),
      goalPlacements: Object.entries(own).flatMap(([unitId, ids]) => ids.map((goalId) => ({ goalId, unitId, relation: 'own' }))) }
    const result = validateLearningUnits([landscape], new UnitGraph([landscape]))
    for (const finding of result.findings) coveredCodes.add(finding.code)
    return result.findings
  }
  const km = orderUnit('km', { parentUnitId: 'p', order: 1, after: ['k1'] }), k3 = orderUnit('k3', { parentUnitId: 'p', order: 2, after: ['km'] })
  // The Product Owner's example: the integrating goal B of the parent requires a goal of A = k1 and a goal of C = k3.
  expectOrder('an own goal of the parent after two of its child units', boardFindings([part, k1, km, k3],
    { p: ['start', 'B', 'exam'], k1: ['a'], km: ['m'], k3: ['c'] }, { B: ['a', 'c'], exam: ['B'], m: ['a'], c: ['m'] }, ['start']), [])
  expectOrder('an own goal of the parent between two child units, against their declared order', boardFindings([part, k1, km, k3],
    { p: ['B'], k1: ['a'], km: ['m'], k3: ['c'] }, { B: ['c'], a: ['B'] }),
  [['LU-E2', 'p', /board of p has a cycle k1 -> km -> k3 -> B -> k1: k1 before km \(declared after\), km before k3 \(declared after\), k3 before B \(B requires c\), B before k1 \(a requires B\) \(rule E2\)/u]])
  // The closing rule (a unit's closing goals follow every child unit) closes no cycle of its own: an own goal
  // that a child unit needs is no closing goal, it lies between the units.
  expectOrder('an own goal of the parent that a later child unit needs', boardFindings([part, k1, km, k3],
    { p: ['B', 'exam'], k1: ['a'], km: ['m'], k3: ['c'] }, { B: ['a'], c: ['B'], exam: ['c'] }), [])
  expectOrder('child units that need each other without a declared order', boardFindings(
    [part, orderUnit('k1', { parentUnitId: 'p', order: 0 }), orderUnit('k2', { parentUnitId: 'p', order: 1 })],
    { k1: ['a1', 'a2'], k2: ['b1', 'b2'] }, { a2: ['b1'], b2: ['a1'] }),
  [['LU-E2', 'p', /cycle k1 -> k2 -> k1: k1 before k2 \(b2 requires a1\), k2 before k1 \(a2 requires b1\)/u]])
  expectOrder('an opening that requires a goal of a child unit', boardFindings([part, k1], { p: ['start'], k1: ['a'] }, { start: ['a'] }, ['start']),
    [['LU-E2', 'p', /cycle k1 -> start -> k1: k1 before start \(start requires a\), start before k1 \(the opening comes first\)/u]])
  expectOrder('an opening that requires another own goal of its unit', boardFindings([orderUnit('u')], { u: ['start', 'first'] },
    { start: ['first'] }, ['start']), [['LU-E2', 'u', /cycle start -> first -> start: start before first \(the opening comes first\), first before start \(start requires first\)/u]])
  expectOrder('two openings give no opening rule', boardFindings([orderUnit('u')], { u: ['start', 'second'] }, { start: ['second'] }, ['start', 'second']), [])
  // The shipped linear algebra course declares its order on every level and is valid with it;
  // validate:learning-units reads the Gymnasium catalog, so this gate holds the course. Since step S2 (1 December
  // 2026) the course declares its units on its clusters; they are read through the one course model.
  const course = json('curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json') as UnitGraphLandscape
  assert.equal(course.programUnits, undefined, 'the course has no programUnits since step S2')
  assert.equal(course.goalPlacements, undefined, 'the course has no goalPlacements since step S2')
  const courseModel = courseModelOf(course)
  assert.equal(courseModel.mixedForms, false)
  const coursePrograms = courseModel.programUnits as UnitGraphLandscape['programUnits'] & object
  const coursePlacements = courseModel.goalPlacements as UnitGraphLandscape['goalPlacements'] & object
  const courseOrder = coursePrograms.flatMap((unit) => ((unit.after ?? []) as string[]).map((previous) => `${previous}<${String(unit.id)}`))
  assert.equal(courseOrder.length, 46, `the course declares 46 order steps: ${courseOrder.join(' ')}`)
  const courseGraph = new UnitGraph([course])
  assert.deepEqual(lines(validateLearningUnits([course], courseGraph).findings), [], 'the shipped course is valid with its declared order')
  // Direct demand suffices (Graph Definition §11.5): on every board of the course, demand lifted from
  // the transitive closure of `requires` already lies in the order generated from the direct `requires`.
  {
    const key = (goalId: string) => `${course.landscapeId}:${goalId}`
    const courseUnits = coursePrograms.map((unit) => ({ id: String(unit.id), parent: unit.parentUnitId as string | undefined,
      after: (unit.after ?? []) as string[] }))
    const ownOf = (unitId: string) => coursePlacements.filter((placement) => placement.unitId === unitId).map((placement) => String(placement.goalId))
    const childrenOf = (unitId: string) => courseUnits.filter((unit) => unit.parent === unitId)
    const scopeOf = (unitId: string): string[] => [...ownOf(unitId), ...childrenOf(unitId).flatMap((child) => scopeOf(child.id))]
    let pairs = 0, modelled = 0, implied = 0
    for (const board of courseUnits) {
      const nodes: BoardOrderNode[] = [...childrenOf(board.id).map((child) => ({ id: child.id, goalIds: scopeOf(child.id) })), ...ownOf(board.id).map((id) => ({ id }))]
      const openings = ownOf(board.id).filter((id) => courseGraph.kind(key(id)) === 'orientation')
      const order = deriveBoardOrder({ nodes, openingId: openings[0],
        after: childrenOf(board.id).flatMap((child) => child.after.map((previous) => ({ unit: child.id, after: previous }))),
        requiresOf: (goalId) => courseGraph.directAtomicRequires(key(goalId)).map(idOfKey) })
      assert.deepEqual(order.cycles, [], `board ${board.id}`)
      modelled += order.hasse.length
      implied += order.implied.length
      const nodeOf = new Map(nodes.flatMap((node) => (node.goalIds ?? [node.id]).map((goalId) => [goalId, node.id] as const)))
      for (const [goalId, target] of nodeOf) for (const required of courseGraph.reach(key(goalId))) {
        const source = nodeOf.get(idOfKey(required))
        if (source === undefined || source === target) continue
        pairs++
        assert(order.precedes(source, target), `board ${board.id}: ${goalId} requires ${idOfKey(required)} transitively, so ${source} comes before ${target}`)
      }
    }
    assert.equal(courseUnits.length, 42, 'the course has 42 boards')
    assert(pairs > 1000 && implied > 0 && modelled > implied,
      `transitive demand was checked on ${pairs} goal pairs; ${modelled} pairs are modelled, ${implied} generating pairs follow from longer paths`)
  }
  // Only a learning unit carries an order of this kind.
  expectOrder('after on a calendar unit', orderFindings([a, { id: 'y5', kind: 'year', label: 'J5', order: 5, after: ['y4'] }]),
    [['LU-UNIT', undefined, /carries learning-unit fields: after/u]])
}

// Learning units declared on catalog clusters (Product Owner, 1 December 2026; concept
// docs/dev/course-units-on-clusters-concept-2026-12-01.md): the cluster is the unit, the rest is read from the
// catalog, and the unchanged validator runs on the projected course model. The old form is refused outside its list.
{
  type Goal = UnitGraphGoal & { learningUnit?: unknown; type?: string }
  const catalogFindings = (landscapes: UnitGraphLandscape[]): UnitFinding[] => {
    const result = validateLearningUnits(landscapes, new UnitGraph(landscapes))
    for (const finding of result.findings) coveredCodes.add(finding.code)
    for (const unit of result.units) assert.equal(unit.structurallyValid, !result.findings.some((finding) => finding.unitId === unit.unitId))
    return result.findings
  }
  const lines = (findings: UnitFinding[]) => findings.map((finding) => `${finding.code} ${finding.unitId ?? '-'}: ${finding.message}`)
  const expectCatalog = (label: string, findings: UnitFinding[], expected: [string, string | undefined, RegExp][]) => {
    assert.equal(findings.length, expected.length, `${label}: ${lines(findings).join(' | ') || 'no finding'}`)
    for (const [code, unitId, message] of expected) {
      assert(findings.some((finding) => finding.code === code && finding.unitId === unitId && message.test(finding.message)),
        `${label}: missing ${code} ${unitId} ${message}; got ${lines(findings).join(' | ') || 'no finding'}`)
    }
  }
  const declaration = (extra: Record<string, unknown> = {}) => ({ promise: 'Ich kann es.', promiseEn: 'I can do it.', revision: '2026-12-01-v1', ...extra })
  const cluster = (id: string, contains: string[], learningUnit?: Record<string, unknown>, extra: Partial<Goal> = {}): Goal =>
    ({ id, type: 'cluster', title: `Einheit ${id}`, titleEn: `Unit ${id}`, contains, ...(learningUnit ? { learningUnit } : {}), ...extra })
  const openingGoal = (id: string): Goal => ({ id, semanticKind: 'orientation' })
  const exam = (id: string, requires: string[] = []): Goal => ({ id, nodeKind: 'exam', requires })
  // Two sibling units under the root, the second declared after the first; the opening of each comes first.
  const course = (goals: Goal[] = [], replace: Record<string, Goal> = {}): UnitGraphLandscape => ({ landscapeId: 'C', learningUnitCoverage: 'complete',
    goals: [cluster('r', ['a', 'b'], undefined, { tags: ['root'] }), cluster('a', ['oa', 'qa'], declaration()),
      cluster('b', ['ob', 'qb'], declaration({ after: ['a'] })), openingGoal('oa'), exam('qa'), openingGoal('ob'), exam('qb', ['qa']), ...goals]
      .map((goal) => replace[goal.id] ?? goal) })
  expectCatalog('two units declared on their clusters', catalogFindings([course()]), [])
  {
    const projection = projectCatalogLearningUnits(course([cluster('nested', ['z-open', 'm-goal', 'a-goal'], declaration()),
      openingGoal('z-open'), { ...exam('m-goal', ['a-goal']), examData: { coveredGoalIds: ['a-goal'] } }, { id: 'a-goal' }],
    { b: cluster('b', ['ob', 'qb', 'nested'], declaration({ after: ['a'] })) }))
    assert.deepEqual(projection.findings, [])
    assert.deepEqual(projection.units.map((unit) => [unit.id, unit.parentUnitId ?? null, unit.order, unit.label, unit.labelEn, unit.openingGoalId]),
      [['a', null, 0, 'Einheit a', 'Unit a', 'oa'], ['b', null, 1, 'Einheit b', 'Unit b', 'ob'], ['nested', 'b', 0, 'Einheit nested', 'Unit nested', 'z-open']],
      'the cluster ID is the unit ID; parent, order, name and opening are read from the catalog')
    assert.deepEqual(projection.units.find((unit) => unit.id === 'nested')!.ownGoalIds, ['z-open', 'm-goal', 'a-goal'],
      'own goals keep the contains order and are never sorted by ID')
    assert.deepEqual(catalogUnitsAsCourse(projection).programUnits.find((unit) => unit.id === 'b')!.after, ['a'])
  }
  // Each rule of the declaration.
  expectCatalog('a present empty after', catalogFindings([course([], { b: cluster('b', ['ob', 'qb'], declaration({ after: [] })) })]),
    [['LU-ORDER', 'b', /after is a non-empty list/u]])
  expectCatalog('a declared cluster with two parents', catalogFindings([course([cluster('r2', ['a'], undefined, { tags: ['root'] })])]),
    [['LU-CATALOG', 'a', /Catalog rule connected: Unit a lies in the contains of 2 goals/u],
      ['LU-ORDER', 'b', /a is not a learning unit of this landscape/u],
      ['LU-R4-UNOWNED', undefined, /Goal oa has no owning unit/u], ['LU-R4-UNOWNED', undefined, /Goal qa has no owning unit/u]])
  expectCatalog('a split ownership path', catalogFindings([course([], { b: cluster('b', ['ob', 'qb', 'qa'], declaration({ after: ['a'] })) })]),
    [['LU-CATALOG', 'b', /Catalog rule onePlace: Goal qa is an own goal of the units a and b/u]])
  expectCatalog('an undeclared cluster between two units', catalogFindings([course([cluster('g', ['c']), cluster('c', ['oc', 'qc'], declaration()),
    openingGoal('oc'), exam('qc')], { a: cluster('a', ['oa', 'qa', 'g'], declaration()) })]),
  [['LU-CATALOG', 'c', /Catalog rule connected: Unit c lies inside unit a under the undeclared cluster g/u]])
  expectCatalog('an opening that is not the first child', catalogFindings([course([], { a: cluster('a', ['qa', 'oa'], declaration()) })]),
    [['LU-CATALOG', 'a', /Catalog rule opening: The opening oa of unit a is not its first child/u]])
  // Only a folder (a unit with child units) needs an opening; a building block (a unit without child units) needs one
  // closing task that examines exactly its at most eight learning goals instead.
  expectCatalog('a folder without an opening', catalogFindings([course([cluster('nested', ['qn'], declaration()), exam('qn')],
    { b: cluster('b', ['ob', 'qb', 'nested'], declaration({ after: ['a'] })), ob: exam('ob') })]),
  [['LU-CATALOG', 'b', /Catalog rule opening: Unit b has child units but no opening/u]])
  const learningGoal = (id: string): Goal => ({ id })
  const closingTask = (id: string, covered: string[], requires = covered): Goal => ({ ...exam(id, requires), examData: { coveredGoalIds: covered } })
  const goalIds = (count: number) => Array.from({ length: count }, (_, index) => `g${index + 1}`)
  const without = (landscape: UnitGraphLandscape, ids: string[]): UnitGraphLandscape =>
    ({ ...landscape, goals: landscape.goals.filter((goal) => !ids.includes(goal.id)) })
  {
    const eight = without(course(goalIds(8).map(learningGoal),
      { a: cluster('a', [...goalIds(8), 'qa'], declaration()), qa: closingTask('qa', goalIds(8)) }), ['oa'])
    const block = projectCatalogLearningUnits(eight)
    assert.deepEqual(block.findings, [])
    assert.equal(block.units.find((unit) => unit.id === 'a')!.openingGoalId, undefined, 'a building block has no opening')
    expectCatalog('a building block with eight learning goals and its closing task, without an opening', catalogFindings([eight]), [])
  }
  expectCatalog('a building block with two closing tasks', catalogFindings([course([], { oa: exam('oa') })]),
    [['LU-CATALOG', 'a', /Catalog rule buildingBlock: Building block a has 2 own closing tasks; it has exactly one/u]])
  expectCatalog('a building block without a closing task', catalogFindings([without(course([learningGoal('g1')],
    { a: cluster('a', ['oa', 'g1'], declaration()), qb: exam('qb', ['g1']) }), ['qa'])]),
  [['LU-CATALOG', 'a', /Catalog rule buildingBlock: Building block a has 0 own closing tasks; it has exactly one/u],
    ['LU-R1', 'a', /Goal g1 lies on no prerequisite path from an own assessment/u]])
  expectCatalog('a building block with nine learning goals', catalogFindings([course(goalIds(9).map(learningGoal),
    { a: cluster('a', ['oa', ...goalIds(9), 'qa'], declaration()), qa: closingTask('qa', goalIds(9)) })]),
  [['LU-CATALOG', 'a', /Catalog rule buildingBlock: Building block a has 9 learning goals; it has at most 8/u]])
  expectCatalog('a closing task that examines fewer and other goals than its building block holds', catalogFindings([course(
    [learningGoal('g1'), learningGoal('g2')],
    { a: cluster('a', ['oa', 'g1', 'g2', 'qa'], declaration()), qa: closingTask('qa', ['g1', 'oa'], ['g1', 'g2', 'oa']) })]),
  [['LU-CATALOG', 'a', /Catalog rule buildingBlock: The closing task qa of building block a does not examine exactly its learning goals \(examData\.coveredGoalIds\); missing g2; beyond them oa$/u]])
  expectCatalog('a declaration on an atomic goal', catalogFindings([course([], { qa: { ...exam('qa'), learningUnit: declaration() } })]),
    [['LU-CATALOG', 'qa', /Catalog rule declaration: Goal qa declares learningUnit but is no cluster/u]])
  expectCatalog('a field outside the declaration', catalogFindings([course([], { a: cluster('a', ['oa', 'qa'], declaration({ access: 'open' })) })]),
    [['LU-CATALOG', 'a', /field learningUnit\.access is not part of the declaration/u]])
  expectCatalog('a cluster without English title', catalogFindings([course([], { a: cluster('a', ['oa', 'qa'], declaration(), { titleEn: undefined }) })]),
    [['LU-UNIT', 'a', /labelEn is missing/u]])
  const oldForm = (landscapeId: string): UnitGraphLandscape => ({ landscapeId, learningUnitCoverage: 'complete',
    goals: [cluster('r', ['oa', 'qa'], undefined, { tags: ['root'] }), openingGoal('oa'), exam('qa')],
    programUnits: [{ id: 'u', kind: 'learningUnit', label: 'Einheit', labelEn: 'Unit', promise: 'Ich kann es.', promiseEn: 'I can do it.', revision: '2026-12-01-v1' }],
    goalPlacements: [{ goalId: 'oa', unitId: 'u', relation: 'own' }, { goalId: 'qa', unitId: 'u', relation: 'own' }] })
  expectCatalog('an old-form unit outside the list', catalogFindings([oldForm('X')]), [['LU-LEGACY', 'u', /Learning unit u is declared in programUnits/u]])
  expectCatalog('an old-form unit of a listed fixture landscape', catalogFindings([oldForm('L')]), [])
  // Both forms in one landscape are refused, and every reader leaves the old learning-unit layer out of the model.
  expectCatalog('both forms in one landscape', catalogFindings([{ ...course(), programUnits: oldForm('C').programUnits, goalPlacements: [] }]),
    [['LU-CATALOG', undefined, /declares learning units on its clusters and also carries learning units or own placements/u],
      ['LU-LEGACY', 'u', /declared in programUnits/u]])
  {
    // A complete catalog with an exam outside its units: a stray own placement neither owns it nor hides the refusal.
    const stray: UnitGraphLandscape = { ...course([exam('qz')], { r: cluster('r', ['a', 'b', 'qz'], undefined, { tags: ['root'] }) }),
      goalPlacements: [{ goalId: 'qz', unitId: 'a', relation: 'own' }] }
    expectCatalog('a stray own placement beside units on clusters', catalogFindings([stray]),
      [['LU-CATALOG', undefined, /also carries learning units or own placements/u], ['LU-R4-UNOWNED', undefined, /Goal qz has no owning unit/u]])
    const model = courseModelOf(stray)
    assert.equal(model.mixedForms, true)
    assert.deepEqual((model.goalPlacements as { goalId: string; unitId: string }[]).filter((placement) => placement.goalId === 'qz'), [],
      'the Cockpit, like the backend, reads only the units on the clusters')
    assert.deepEqual(withCatalogLearningUnits(stray).goalPlacements, model.goalPlacements)
  }
  // The validator's flag for course models projected from views is an option of the caller, never a field of the data.
  expectCatalog('a raw catalog that names itself a view projection', catalogFindings([{ ...oldForm('X'), learningUnitForm: 'compositionView' } as UnitGraphLandscape]),
    [['LU-LEGACY', 'u', /declared in programUnits/u]])
  assert.deepEqual(validateLearningUnits([oldForm('X')], new UnitGraph([oldForm('X')]), { viewProjection: true }).findings, [],
    'a course model projected from a view is no old form')
  expectCatalog('an old-form unit of a fixture landscape under another ID', catalogFindings([{ ...oldForm('L'),
    programUnits: [{ ...oldForm('L').programUnits![0], id: 'unlisted' }], goalPlacements: [{ goalId: 'oa', unitId: 'unlisted', relation: 'own' },
      { goalId: 'qa', unitId: 'unlisted', relation: 'own' }] }]), [['LU-LEGACY', 'unlisted', /declared in programUnits/u]])
  assert.deepEqual(LEGACY_LEARNING_UNIT_DECLARATIONS.filter((entry) => entry.until !== 'fixture').map((entry) =>
    [entry.landscapeId, entry.unitIds.length]), [['68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', 2], ['7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a', 1]],
  'the old form is kept for the three Gymnasium units only; the Linear Algebra course is converted (step S2)')

  // The same course in both forms gives the same units: the nested backend fixture and the shipped Linear Algebra course.
  const toCatalogForm = (landscape: UnitGraphLandscape) => {
    const { converted, clusterOf } = convertCourseUnitsToClusters(landscape as never)
    const units = (landscape.programUnits ?? []) as Array<{ id: string; parentUnitId?: string; after?: string[]; order?: unknown }>
    const own = (unitId: string) => (landscape.goalPlacements ?? []).filter((placement) => placement.unitId === unitId).map((placement) => String(placement.goalId))
    return { converted: converted as UnitGraphLandscape, clusterOf, units, own }
  }
  const sameUnits = (label: string, old: UnitGraphLandscape, converted: UnitGraphLandscape, clusterOf: Map<string, string>,
    units: Array<{ id: string; parentUnitId?: string; after?: string[]; order?: unknown }>, own: (unitId: string) => string[],
    buildingBlocksWithoutClosingTask: string[]) => {
    // The same findings in both forms, by code, unit and goal (the nested fixture is a runtime fixture without R1),
    // besides the building block rule, a rule of units on clusters that the old form does not know.
    const findingKeys = (findings: UnitFinding[], id: (unitId: string) => string) =>
      findings.map((finding) => `${finding.code} ${finding.unitId === undefined ? '-' : id(finding.unitId)} ${finding.goalId ?? '-'}`).sort()
    const buildingBlockRule = (finding: UnitFinding) => finding.code === 'LU-CATALOG' && /^Catalog rule buildingBlock: /u.test(finding.message)
    const convertedFindings = catalogFindings([converted])
    assert.deepEqual(convertedFindings.filter(buildingBlockRule).map((finding) => `${finding.unitId}: ${finding.message}`).sort(),
      buildingBlocksWithoutClosingTask.map((id) => `${clusterOf.get(id)}: Catalog rule buildingBlock: Building block ${clusterOf.get(id)} `
        + 'has 0 own closing tasks; it has exactly one').sort(), `${label}: the building block rule in the new form`)
    assert.deepEqual(findingKeys(convertedFindings.filter((finding) => !buildingBlockRule(finding)), (id) => id),
      findingKeys(catalogFindings([old]), (id) => clusterOf.get(id)!), `${label}: the same findings in both forms`)
    const projection = projectCatalogLearningUnits(converted)
    assert.equal(projection.units.length, units.length, `${label}: every unit`)
    const siblingRank = (list: Array<{ id: string; parentUnitId?: string; order?: unknown }>, id: string) => {
      const unit = list.find((entry) => entry.id === id)!
      return list.filter((entry) => entry.parentUnitId === unit.parentUnitId).sort((left, right) => Number(left.order) - Number(right.order))
        .findIndex((entry) => entry.id === id)
    }
    for (const unit of units) {
      const projected = projection.units.find((entry) => entry.id === clusterOf.get(unit.id))!
      assert.deepEqual(projected.ownGoalIds, own(unit.id), `${label}/${unit.id}: own goals in the same order`)
      assert.equal(projected.parentUnitId, unit.parentUnitId === undefined ? undefined : clusterOf.get(unit.parentUnitId), `${label}/${unit.id}: parent`)
      assert.deepEqual(projected.after, unit.after?.map((id) => clusterOf.get(id)), `${label}/${unit.id}: after`)
      assert.equal(projected.order, siblingRank(units, unit.id), `${label}/${unit.id}: place among its siblings`)
      assert.equal(projected.label, (converted.goals.find((goal) => goal.id === projected.id)!).title, `${label}/${unit.id}: the cluster's title`)
    }
    const summaries = (landscape: UnitGraphLandscape, id: (unitId: string) => string) =>
      validateLearningUnits([landscape], new UnitGraph([landscape])).units.map((unit) => ({ ...unit, unitId: id(unit.unitId) }))
        .sort((left, right) => left.unitId.localeCompare(right.unitId))
    const blocks = new Set(buildingBlocksWithoutClosingTask.map((id) => clusterOf.get(id)!))
    assert.deepEqual(summaries(converted, (id) => id), summaries(old, (id) => clusterOf.get(id)!)
      .map((unit) => blocks.has(unit.unitId) ? { ...unit, structurallyValid: false } : unit), `${label}: the same unit summaries`)
  }
  const nestedOld = json('backend/src/test/resources/nested-unit-course/json/course.en.json') as UnitGraphLandscape
  const nestedNew = json('backend/src/test/resources/nested-unit-course-clusters/json/course.en.json') as UnitGraphLandscape
  const nested = toCatalogForm(nestedOld)
  assert.deepEqual(nested.converted.goals.map((goal) => (goal as Goal).learningUnit ?? null),
    nestedNew.goals.map((goal) => (goal as Goal).learningUnit ?? null), 'the new-form fixture is the nested fixture with its units on their clusters')
  // Its three leaf units open with an orientation goal and have no closing task: building blocks without one in the new form.
  sameUnits('the nested fixture', nestedOld, nestedNew, nested.clusterOf, nested.units, nested.own, ['refresher', 'child-a', 'child-b'])
  // The Linear Algebra course declares its 42 units on its clusters: the course, its three parts and 38 building
  // blocks. Only the course and the parts are folders with an opening; every building block has its closing task.
  const linearAlgebra = json('curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json') as UnitGraphLandscape
  const linearAlgebraUnits = projectCatalogLearningUnits(linearAlgebra)
  assert.deepEqual(linearAlgebraUnits.findings, [])
  assert.equal(linearAlgebraUnits.units.length, 42, 'every unit of the Linear Algebra course is declared on its cluster')
  const folders = linearAlgebraUnits.units.filter((unit) => unit.childUnitIds.length > 0)
  assert.deepEqual(folders.map((unit) => unit.parentUnitId === undefined ? 'course' : unit.childUnitIds.length),
    ['course', 15, 10, 12], 'the course and its three parts are the folders')
  assert(folders.every((unit) => unit.openingGoalId !== undefined), 'every folder opens with its own orientation goal')
  assert(linearAlgebraUnits.units.filter((unit) => unit.childUnitIds.length === 0).every((unit) => unit.openingGoalId === undefined),
    'no building block has an opening')
  assert.deepEqual(linearAlgebraUnits.goalIdsOutsideUnits, [], 'every atomic goal of the course lies in a unit')
  expectCatalog('the Linear Algebra course in the new form', catalogFindings([linearAlgebra]), [])
  // No package format carries the declaration yet: FWU-OWL and the other package paths refuse it by name.
  assert.doesNotThrow(() => assertNoCatalogLearningUnits(nestedOld, 'course.json'))
  assert.throws(() => assertNoCatalogLearningUnits(linearAlgebra, 'course.json'), UnsupportedCatalogLearningUnitError)
  assert.throws(() => assertNoCatalogLearningUnits(course(), 'course.json'), (error: unknown) => error instanceof UnsupportedCatalogLearningUnitError
    && /^course\.json: goal a of landscape C declares learningUnit on its cluster; /u.test(error.message))
}

// Every finding code the validator can emit is exercised by at least one fixture.
const source = readFileSync(resolve(root, 'app/scripts/lib/learningUnitContracts.ts'), 'utf8')
const declaredCodes = [...source.matchAll(/'(LU-[A-Z0-9-]+)'/gu)].map((match) => match[1])
assert.deepEqual([...new Set(declaredCodes)].sort(), [...coveredCodes].sort(), 'Each finding code needs a fixture')

// The runtime landscape schema states the same closed declaration for program units and placements.
const runtimeSchema = json('docs/landscape-runtime.schema.json') as { $defs: Record<string, unknown> }
const fragment = (name: string) => new Ajv2020({ allErrors: true, strict: false })
  .compile({ $schema: 'https://json-schema.org/draft/2020-12/schema', $ref: `#/$defs/${name}`, $defs: runtimeSchema.$defs })
const programUnitSchema = fragment('programUnit'), goalPlacementSchema = fragment('goalPlacement'), goalSchema = fragment('goal')
const learningUnit = { id: 'u', kind: 'learningUnit', label: 'Einheit', labelEn: 'Unit', promise: 'Ich kann es.', promiseEn: 'I can do it.', revision: '2026-11-12-v1' }
const yearUnit = { id: 'y5', kind: 'year', label: 'Jahrgangsstufe 5', shortLabel: 'J5', order: 5 }
assert(programUnitSchema(learningUnit) && programUnitSchema({ ...learningUnit, parentUnitId: 'top', order: 1 }) && programUnitSchema(yearUnit))
for (const [label, unit] of Object.entries({
  'a learning unit without an English promise': { ...learningUnit, promiseEn: undefined },
  'a learning unit with a field outside the contract': { ...learningUnit, waivableGoalIds: ['A'] },
  'a learning unit with a short label': { ...learningUnit, shortLabel: 'U' },
  'a learning unit with a free-form revision': { ...learningUnit, revision: 'latest' },
  'a learning unit whose ID is no slug': { ...learningUnit, id: 'Unit_A' },
  'a learning promise on a year unit': { ...yearUnit, promise: 'Kein Lernversprechen.' },
  'a declared order on a year unit': { ...yearUnit, after: ['y4'] },
  'an empty declared order': { ...learningUnit, after: [] },
  'a declared order that is no list': { ...learningUnit, after: 'v' },
  'a declared order with a repeated unit': { ...learningUnit, after: ['v', 'v'] },
})) assert(!programUnitSchema(JSON.parse(JSON.stringify(unit))), `Runtime schema must reject ${label}`)
assert(programUnitSchema({ ...learningUnit, order: 2, after: ['v', 'w'] }), 'A learning unit may name the sibling units it comes after')
assert(goalPlacementSchema({ goalId: 'A', unitId: 'u', relation: 'own' }))
assert(goalPlacementSchema({ goalId: 'A', unitId: 'y5', relation: 'primary', context: { jurisdiction: 'DE-HE' } }))
assert(!goalPlacementSchema({ goalId: 'A', unitId: 'u', relation: 'own', context: { jurisdiction: 'DE-HE' } }), 'Ownership carries no context')
assert(!goalPlacementSchema({ goalId: 'A', unitId: 'u', relation: 'own', waivedGoalIds: ['B'] }), 'Ownership carries no undeclared field')
assert(goalPlacementSchema({ goalId: 'A', unitId: 'y5', relation: 'primary', note: 'calendar placements stay open' }))
const coverageReview = { assessmentGoalId: 'Q', goalIds: ['A'], reference: 'review.md',
  taskRevision: `sha256:${'0'.repeat(64)}`, rubricRevision: `sha256:${'0'.repeat(64)}` }
const reviewedUnit = (review: unknown) => JSON.parse(JSON.stringify({ ...learningUnit, coverageReviews: [review] }))
assert(programUnitSchema(reviewedUnit(coverageReview)), JSON.stringify(programUnitSchema.errors))
assert(!programUnitSchema(reviewedUnit({ ...coverageReview, approvedBy: 'someone' })), 'A coverage review has exactly its five fields')
assert(!programUnitSchema(reviewedUnit({ ...coverageReview, assessmentGoalId: undefined })), 'A coverage review names its assessment')
assert(!programUnitSchema(reviewedUnit({ ...coverageReview, goalIds: [] })), 'A coverage review names at least one goal')
assert(!programUnitSchema(reviewedUnit({ ...coverageReview, taskRevision: 'latest' })), 'A coverage review binds a sha256 task revision')
assert(!programUnitSchema({ ...yearUnit, coverageReviews: [] }), 'Only a learning unit carries coverage reviews')
// Goal objects carry nothing of the unit contract, so a review never changes a goal's bytes.
const examGoal = { id: 'Q', title: 'Q', description: 'Q', weight: 1, contains: [], requires: [], dimensionTags: { phase: 'Q2' },
  examData: { taskContent: 'Task', solutionContent: 'Solution', scoring: { maxPoints: 2, passingPoints: 1, steps: [] } } }
assert(goalSchema(examGoal), JSON.stringify(goalSchema.errors))
assert.equal('coverageReview' in (runtimeSchema.$defs.goal as { properties: { examData: { properties: object } } }).properties.examData.properties, false)
// A unit declared on its catalog cluster (1 December 2026): a closed object on the cluster goal.
const unitCluster = { id: 'C', title: 'U1 · Einheit', titleEn: 'U1 · Unit', description: 'C', weight: 1, contains: ['Q'], requires: [],
  dimensionTags: { phase: 'Q2' }, type: 'cluster', learningUnit: { promise: 'Ich kann es.', promiseEn: 'I can do it.', revision: '2026-12-01-v1' } }
assert(goalSchema(unitCluster), JSON.stringify(goalSchema.errors))
assert(goalSchema({ ...unitCluster, learningUnit: { ...unitCluster.learningUnit, after: ['B'] } }), JSON.stringify(goalSchema.errors))
for (const [label, learningUnit] of Object.entries({
  'an empty declared order': { ...unitCluster.learningUnit, after: [] },
  'a repeated sibling': { ...unitCluster.learningUnit, after: ['B', 'B'] },
  'a missing English promise': { ...unitCluster.learningUnit, promiseEn: undefined },
  'a free-form revision': { ...unitCluster.learningUnit, revision: 'latest' },
  'a field outside the declaration': { ...unitCluster.learningUnit, label: 'Unit' },
})) assert(!goalSchema(JSON.parse(JSON.stringify({ ...unitCluster, learningUnit }))), `Runtime schema must reject ${label}`)

// Goal kinds mirror the backend completion semantics, including legacy encodings.
const kindOf = (goal: Omit<UnitGraphGoal, 'id'>) => new UnitGraph([{ landscapeId: 'L', goals: [{ id: 'g', ...goal }] }]).kinds('L:g')
assert.deepEqual(kindOf({}), ['ordinary'])
assert.deepEqual(kindOf({ nodeKind: 'tutor' }), ['ordinary'])
assert.deepEqual(kindOf({ nodeKind: 'EXAM' }), ['assessment'])
assert.deepEqual(kindOf({ examData: {} }), ['assessment'])
assert.deepEqual(kindOf({ semanticKind: 'practiceAssessment' }), ['assessment'])
assert.deepEqual(kindOf({ extendedData: { vocabularySource: '/data/deck.json' } }), ['memory'])
assert.deepEqual(kindOf({ tags: ['srs-deck:math'] }), ['memory'])
assert.deepEqual(kindOf({ semanticKind: 'orientation' }), ['orientation'])
assert.deepEqual(kindOf({ tags: ['orientation'] }), ['orientation'])
// An explicit semantic kind decides; the legacy orientation tag is then ignored.
assert.deepEqual(kindOf({ semanticKind: 'content', tags: ['orientation'] }), ['ordinary'])

// Review bindings are refused for content the backend would hash differently.
const exam = (scoring: unknown, taskContent = 'Task'): UnitGraphGoal =>
  ({ id: 'Q', examData: { taskContent, solutionContent: 'Solution', scoring } })
assert.throws(() => assessmentReviewRevisions(exam({ maxPoints: 2.5 })), /integer numbers/u)
assert.throws(() => assessmentReviewRevisions(exam({ maxPoints: 2 }, 'Task\u0001')), /control character/u)
assert.throws(() => assessmentReviewRevisions({ id: 'Q', examData: { taskContent: 'Task' } }), /lacks a task, solution or rubric/u)
assert.equal(assessmentReviewRevisions(exam({ b: 1, a: [2, 1] })).rubricRevision,
  assessmentReviewRevisions(exam({ a: [2, 1], b: 1 })).rubricRevision, 'Object key order must not change a binding')
assert.notEqual(assessmentReviewRevisions(exam({ a: [2, 1] })).rubricRevision,
  assessmentReviewRevisions(exam({ a: [1, 2] })).rubricRevision, 'Array order is part of a binding')

// The binding equals the one the backend verifies for the shipped assessment-completion pilot.
const pilot = json('curricula/DE/Gymnasium/completion-profiles/math-dot-product-projection.json') as {
  review: { taskRevision: string; rubricRevision: string }; rules: { assessmentGoalIds: string[] }[]
}
const mathematics = json('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json') as UnitGraphLandscape
const pilotAssessments = pilot.rules.flatMap((rule) => rule.assessmentGoalIds)
assert.equal(pilotAssessments.length, 1, 'The pilot binds exactly one assessment')
const pilotGoal = mathematics.goals.find((goal) => goal.id === pilotAssessments[0])
assert(pilotGoal, 'Pilot assessment must exist in canonical Mathematics')
assert.deepEqual(assessmentReviewRevisions(pilotGoal),
  { taskRevision: pilot.review.taskRevision, rubricRevision: pilot.review.rubricRevision },
  'TypeScript and backend review bindings must agree')

// A graduated rubric row can award partial points within the maximum advertised for its part.
const partialCreditSource = `## example
### Aufgabe
1. Vergleiche und begründe. (3 BE)
2. Markiere die Zahl. (1 BE)
### Lösung
Beispiellösung
### Bewertung
Eine richtige Angabe zählt in jedem Teil.
| Schritt | BE | Kriterium |
| --- | --- | --- |
| 1 | 3 | 1 Punkt für den Vergleich, bis zu 2 weitere für die Begründung. |
| 2 | 1 | Position |
Erreichbar sind 4 BE. Bestanden ist die Prüfung mit 3 BE.`
const readAssessment = (source: string) => readLearningUnitAssessmentSource(source, 'example.md', {
  sectionKey: 'example', stepIdPrefix: 'example',
})
const partialAssessment = readAssessment(partialCreditSource)
assert(!partialAssessment.taskContent.includes('Eine richtige Angabe zählt'), 'Do not expose grading notes in the task before submission')
assert.equal(partialAssessment.solutionContent, 'Beispiellösung\n\n**Hinweise zur Bewertung**\n\nEine richtige Angabe zählt in jedem Teil.',
  'The released evaluation after submission includes the common grading instructions')
assert.deepEqual(partialAssessment.scoring, { maxPoints: 4, passingPoints: 3, steps: [
  { id: 'example_1', points: 3, description: '1 Punkt für den Vergleich, bis zu 2 weitere für die Begründung.' },
  { id: 'example_2', points: 1, description: 'Position' },
] })
assert.throws(() => readAssessment(partialCreditSource.replace('(3 BE)', '(1 BE)')), /other points/u)
assert.throws(() => readAssessment(partialCreditSource.replace('| 2 | 1 | Position', '| 3 | 1 | Position')), /numbered from 1/u)
assert.throws(() => readAssessment(partialCreditSource.replace('mit 3 BE', 'mit 5 BE')), /passing score/u)
const partialRevisions = assessmentReviewRevisions({ id: 'A', examData: partialAssessment })
const rawSourceHash = createHash('sha256').update(partialCreditSource).digest('hex')
const reviewRow = `| A | \`${rawSourceHash}\` | ${partialRevisions.taskRevision} | ${partialRevisions.rubricRevision} |`
assertLearningUnitAssessmentReview(reviewRow, 'A', partialCreditSource, partialRevisions)
assert.throws(() => assertLearningUnitAssessmentReview(reviewRow, 'B', partialCreditSource, partialRevisions), /same review-table row/u)
assert.throws(() => assertLearningUnitAssessmentReview(reviewRow, 'A', partialCreditSource + '\n', partialRevisions), /same review-table row/u)
assert.throws(() => assertLearningUnitAssessmentReview(
  reviewRow.replace(`| ${partialRevisions.rubricRevision}`, `|\n| B | ${partialRevisions.rubricRevision}`), 'A', partialCreditSource, partialRevisions,
), /same review-table row/u)

// CLI contract: 0 valid, 1 findings, 2 malformed input.
const work = mkdtempSync(join(tmpdir(), 'learning-unit-cli-'))
try {
  const canonical = join(work, 'canonical')
  mkdirSync(canonical)
  const run = (...args: string[]) => spawnSync(process.execPath,
    [resolve(root, 'app/node_modules/tsx/dist/cli.mjs'), resolve(root, 'app/scripts/validateLearningUnits.ts'), ...args],
    { cwd: resolve(root, 'app'), encoding: 'utf8' })
  const unit = { id: 'u', kind: 'learningUnit', label: 'Einheit', labelEn: 'Unit', promise: 'Ich kann es.', promiseEn: 'I can do it.', revision: '2026-11-12-v1' }
  const write = (landscape: Record<string, unknown>) => writeFileSync(join(canonical, 'L.json'), JSON.stringify({
    landscapeId: 'L', goals: [{ id: 'Q', nodeKind: 'exam', requires: ['A'] }, { id: 'A' }, { id: 'C' }], ...landscape,
  }))
  const own = (...goalIds: string[]) => goalIds.map((goalId) => ({ goalId, unitId: 'u', relation: 'own' }))
  const local = ['--canonical', canonical]

  write({})
  let outcome = run(...local)
  assert.equal(outcome.status, 0, outcome.stderr)
  assert.match(outcome.stdout, /passed: 1 landscape\(s\), 0 unit\(s\), 0 finding\(s\)/u, 'No authored unit is a valid state')

  write({ programUnits: [unit], goalPlacements: own('Q', 'A') })
  outcome = run(...local)
  assert.equal(outcome.status, 0, outcome.stderr)
  assert.match(outcome.stdout, /L \(partial\): 2\/3 atomic goals owned; without unit: 1 ordinary/u)
  assert.match(outcome.stdout, /u: valid; own 1 ordinary, 1 assessment, 0 memory, 0 orientation; total scope 2; reviewed coverage missing for 1 goal/u)

  write({
    goals: [{ id: 'Q', nodeKind: 'exam', requires: ['A'] }, { id: 'A' }, { id: 'opening', semanticKind: 'orientation' }],
    programUnits: [unit, { ...unit, id: 'child', parentUnitId: 'u' }],
    goalPlacements: [...own('Q', 'A', 'opening'), { goalId: 'opening', unitId: 'child', relation: 'own' }],
  })
  outcome = run(...local)
  assert.equal(outcome.status, 1, outcome.stderr)
  assert.match(outcome.stderr, /LU-R4-MULTIPLE L\/u: Goal opening is owned by u, child/u)
  assert.match(outcome.stderr, /LU-R4-MULTIPLE L\/child: Goal opening is owned by u, child/u)

  write({ programUnits: [unit], goalPlacements: own('Q', 'A', 'C') })
  outcome = run(...local)
  assert.equal(outcome.status, 1)
  assert.match(outcome.stderr, /LU-R1 L\/u: Goal C lies on no prerequisite path/u)
  assert.match(outcome.stdout, /u: INVALID/u)

  write({ programUnits: [unit], goalPlacements: own('Q', 'A'), learningUnitCoverage: 'complete' })
  outcome = run(...local)
  assert.equal(outcome.status, 1)
  assert.match(outcome.stderr, /LU-R4-UNOWNED L: Goal C has no owning unit/u)

  write({ programUnits: [{ ...unit, waivableGoalIds: ['A'] }], goalPlacements: own('Q', 'A') })
  outcome = run(...local)
  assert.equal(outcome.status, 1)
  assert.match(outcome.stderr, /LU-UNIT L\/u: Learning unit u: field waivableGoalIds is not part of the contract/u)

  writeFileSync(join(canonical, 'L.json'), '{ not json')
  assert.equal(run(...local).status, 2)
  assert.equal(run('--unknown').status, 2)
  assert.equal(run('--canonical').status, 2)
  assert.equal(run('--canonical', join(work, 'missing')).status, 2)

  // The repository's own landscapes are valid at this commit.
  outcome = run()
  assert.equal(outcome.status, 0, `${outcome.stdout}\n${outcome.stderr}`)
} finally {
  rmSync(work, { recursive: true, force: true })
}

console.log(`Learning-unit contract tests passed: ${fixtures.cases.length} fixture cases, ${coveredCodes.size} finding codes.`)
