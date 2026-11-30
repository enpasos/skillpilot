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
  UnitGraph, assessmentReviewRevisions, validateLearningUnits, validateOfferedScopes,
  type UnitFinding, type UnitGraphGoal, type UnitGraphLandscape,
} from './lib/learningUnitContracts'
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
  // validate:learning-units reads the Gymnasium catalog, so this gate holds the course.
  const course = json('curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.en.json') as UnitGraphLandscape
  const courseOrder = (course.programUnits ?? []).flatMap((unit) => ((unit.after ?? []) as string[]).map((previous) => `${previous}<${String(unit.id)}`))
  assert.equal(courseOrder.length, 16, `the course declares 16 order steps: ${courseOrder.join(' ')}`)
  const courseGraph = new UnitGraph([course])
  assert.deepEqual(lines(validateLearningUnits([course], courseGraph).findings), [], 'the shipped course is valid with its declared order')
  // Direct demand suffices (Graph Definition §11.5): on every board of the course, demand lifted from
  // the transitive closure of `requires` already lies in the order generated from the direct `requires`.
  {
    const key = (goalId: string) => `${course.landscapeId}:${goalId}`
    const courseUnits = (course.programUnits ?? []).map((unit) => ({ id: String(unit.id), parent: unit.parentUnitId as string | undefined,
      after: (unit.after ?? []) as string[] }))
    const ownOf = (unitId: string) => (course.goalPlacements ?? []).filter((placement) => placement.unitId === unitId).map((placement) => String(placement.goalId))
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
    assert.equal(courseUnits.length, 21, 'the course has 21 boards')
    assert(pairs > 1000 && implied > 0 && modelled > implied,
      `transitive demand was checked on ${pairs} goal pairs; ${modelled} pairs are modelled, ${implied} generating pairs follow from longer paths`)
  }
  // Only a learning unit carries an order of this kind.
  expectOrder('after on a calendar unit', orderFindings([a, { id: 'y5', kind: 'year', label: 'J5', order: 5, after: ['y4'] }]),
    [['LU-UNIT', undefined, /carries learning-unit fields: after/u]])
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
