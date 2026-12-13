// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import type { ProjectedCatalogUnit } from '../src/utils/catalogLearningUnits'
import { fingerprintCurrentCurriculumDocument as digest } from './currentCurriculumCatalog'
import { linearAlgebraUnitContext } from './lib/linearAlgebraUnitContext'
import { checkCodexExamObservation, checkPreparedExamTurns, checkSelectedExamSource, openAiExamHarnessSources, coachBackendSources, reviewAlgebraUnits } from './lib/m8LinearAlgebraUnitReviews'

// A small, isolated edition keeps the regression executable when a real package rightfully stales its evidence.
const repository = mkdtempSync(join(tmpdir(), 'm8-algebra-units-'))
const fixture = join(repository, 'curricula/US/MIT_OCW/18.06-aligned')
const cases = join(fixture, 'reviews/units'), readings = join(fixture, 'reviews/understanding')
const backend = join(repository, 'backend/src/main/java/com/skillpilot/backend')
const sha = (text: string) => 'sha256:' + createHash('sha256').update(text).digest('hex')
const put = (dir: string, name: string, value: unknown) => {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value)
  writeFileSync(join(dir, name), serialized)
  return { file: name, sha256: sha(serialized) }
}
try {
  mkdirSync(cases, { recursive: true }); mkdirSync(readings)
  const backendSources = Object.fromEntries(coachBackendSources.map(name => {
    mkdirSync(dirname(join(backend, name)), { recursive: true })
    return [name, put(backend, name, 'recorded ' + name).sha256]
  }))
  const cardSources = Object.fromEntries(['service/srs/SrsCardScope.java', 'service/srs/SrsCardRelease.java'].map(name => {
    mkdirSync(dirname(join(backend, name)), { recursive: true })
    return [name, put(backend, name, 'recorded ' + name).sha256]
  }))
  const manifest = put(fixture, 'curriculum_manifest.json', { curricula: [{ id: 'course' }] })
  const runner = put(fixture, 'runner.java', 'synthetic runner identity')
  const exam = { reviewStatus: 'released', coveredGoalIds: ['b'], taskContent: '0,5', taskContentEn: '0.5', solutionContent: 'result', scoring: {
    maxPoints: 2, passingPoints: 1.5, steps: [{ id: 'method', points: 2, description: 'show method' }] } }
  const ordinary = (id: string, requires: string[] = []) => ({ id, shortKey: 'linear-algebra-' + id, type: 'atomic', semanticKind: 'curricularAtomic', contains: [], requires })
  const rootGoal = { ...ordinary('unit'), learningUnit: { promise: 'p', promiseEn: 'p', revision: 'v1' }, type: 'cluster', contains: ['open', 'a', 'b', 'exam'] }
  const goals = [rootGoal, { ...ordinary('open'), semanticKind: 'orientation' }, ordinary('a'), ordinary('b',['a']),
    { ...ordinary('exam',['b']), semanticKind: 'practiceAssessment', examData: exam }] as unknown as LearningGoal[]
  const course = { landscapeId: 'course', goals } as SkillLandscape
  const projected = { id: 'unit', openingGoalId: 'open', ownGoalIds: rootGoal.contains, childUnitIds: [] } as unknown as ProjectedCatalogUnit
  const contextSha256 = linearAlgebraUnitContext(new Map(goals.map(g => [g.id,g])), goals[0], fixture)
  const source = { readerA: put(readings, 'unit-review-a.md', 'Independent A'), readerB: put(readings, 'unit-review-b.md', 'Independent B'),
    visuals: put(readings, 'unit-visuals.md', 'visual review'), synthesis: put(readings, 'unit-synthesis.md', 'synthesis'),
    profiles: put(readings, 'unit.jsonl', ['a','b'].map(goalId => JSON.stringify({ landscapeId: 'course', goalId, status: 'needs_human_review', reviewAuthority: 'ai_candidate', evidenceLevel: 'E1', maximumClaimScope: 'G1', profile: { applicationCaseBriefs: [{ id: 'one' }, { id: 'two' }] } })).join('\n')) }
  put(readings, 'review-index.json', { landscapeId: 'course', reviews: [{ unitId: 'unit', contextSha256, ...source }] })
  const record = { unitId: 'unit', contextSha256, readings: source, entryAndOutcome: 'entry and outcome', coreAndExtensions: 'core only',
    actions: [{ goalId: 'a', action: 'read', firstUse: {} }, { goalId: 'b', action: 'apply', firstUse: { a: 'read the input' } }],
    assessments: [{ goalId: 'exam', firstUse: { b: 'uses the method' }, validAlternative: 'second valid method', alternativeCriteria: ['method'],
      minorError: 'one arithmetic slip', minorSlipMaximumDeduction: 0.5,
      omissions: [{ goalId: 'b', performance: 'method', withheldSteps: ['method'], ceiling: 0, requiredToPass: true }] }] }
  const writeCases = (records: unknown[]) => put(cases, 'cases.json', { schemaVersion: 1, landscapeId: 'course', cases: records })
  writeCases([record])
  const fingerprint = digest({ taskRevision: digest({ taskContent: exam.taskContent, solutionContent: exam.solutionContent }),
    rubricRevision: digest(exam.scoring), taskContentEn: exam.taskContentEn })
  const trace = { schemaVersion: 2, backendSources: { ...backendSources, ...cardSources }, autoPilot: false, completedAt: '2026-12-13T00:00:00Z', sourceFiles: { 'curriculum_manifest.json': manifest.sha256.slice(7) },
    goalBindings: Object.fromEntries(goals.map(g => [g.id, digest(g)])), goalOrder: ['open','a','b','exam'], assessments: { exam: {
      resumedGoalId: 'exam', retryGoalId: 'exam', savedGoalId: 'exam', feedbackGuidanceReturned: true,
      incompleteScore: 0, earnedPoints: 1.5, passingPoints: 1.5, fingerprint } }, practicedCards: [], verifiedCards: [], masteredGoals: 4, courseComplete: true }
  const index = { runnerSha256: runner.sha256, manual: put(cases, 'manual.json', trace), autopilot: put(cases, 'autopilot.json', { ...trace, autoPilot: true }) }
  const writeIndex = () => put(cases, 'runs.json', index)
  writeIndex()
  const check = (edition = course) => reviewAlgebraUnits(edition, [projected], fixture, join(fixture, runner.file))[0]
  assert.equal(check().didacticReview, 'reviewedWithOpenFeedback')
  assert.equal(check().teaching.profileEvidence?.[0].evidenceLevel, 'E1')
  const exchanges = ['manual','autopilot'].map(mode => ({ mode, assessmentId: 'exam', materialFingerprint: fingerprint, firstScore: 0, retryScore: 2,
    submittedWork: 'candidate only names the result', feedback: 'show the missing method', retryWork: 'complete calculation', observedNextGoalId: null, nextFrontierGoalIds: [],
    turns: [
      { learnerMessage: 'start the exam', coachMessages: ['exam ready'], activeGoalId: 'exam', verifiedExamPassCount: 0 },
      { learnerMessage: 'candidate only names the result', coachMessages: ['show the missing method'], activeGoalId: 'exam', verifiedExamPassCount: 0 },
      { learnerMessage: 'retry', coachMessages: ['exam ready'], activeGoalId: 'exam', verifiedExamPassCount: 0 },
      { learnerMessage: 'complete calculation', coachMessages: ['passed'], activeGoalId: null, verifiedExamPassCount: 1 },
    ] }))
  const exchange = put(cases, 'unit-feedback.json', { unitId: 'unit', contextSha256, observer: 'fixture host', source: 'synthetic test transcript', records: exchanges })
  const review = put(cases, 'unit-feedback-review.json', { unitId: 'unit', exchangeSha256: exchange.sha256, reviewer: 'second fixture reader', authority: 'AI',
    decisions: exchanges.map(e => ({ mode: e.mode, decision: 'supported', scoreRationale: 'method originally absent', individualCorrection: 'specific missed step', nextAction: 'course completion' })) })
  writeCases([{ ...record, feedback: { exchange, review } }])
  assert.equal(check().didacticReview, 'accepted')
  const secondHostExchange = { ...exchange, file: 'unit-openai-feedback.json' }
  const secondHostReview = { ...review, file: 'unit-openai-feedback-review.json' }
  copyFileSync(join(cases, exchange.file), join(cases, secondHostExchange.file))
  copyFileSync(join(cases, review.file), join(cases, secondHostReview.file))
  writeCases([{ ...record, feedback: { provider: 'openai-codex', exchange: secondHostExchange, review: secondHostReview } }])
  assert.match(check().learnerFeedback.reason ?? '', /Missing OpenAI source attribution/)
  writeCases([{ ...record, feedback: { provider: 'openai-codex', exchange: secondHostExchange, review } }])
  assert.match(check().learnerFeedback.reason ?? '', /Unexpected evidence role or filename/)
  writeCases([{ ...record, feedback: { exchange: secondHostExchange, review: secondHostReview } }])
  assert.match(check().learnerFeedback.reason ?? '', /Unexpected evidence role or filename/)
  const inconsistentObservations = [
    { turn: 1, changes: { coachMessages: ['the recorded feedback was never delivered'] }, error: /delivered coach message/ },
    { turn: 1, changes: { verifiedExamPassCount: 1 }, error: /pass was recorded before/ },
    { turn: 3, changes: { verifiedExamPassCount: 0 }, error: /No new receipt/ },
    { turn: 3, changes: { activeGoalId: 'exam' }, error: /observed active goal/ },
  ]
  for (const { turn, changes, error } of inconsistentObservations) {
    const records = structuredClone(exchanges)
    Object.assign(records[0].turns[turn], changes)
    const changed = put(cases, exchange.file, { unitId: 'unit', contextSha256, observer: 'fixture host', source: 'test transcript', records })
    const changedReview = put(cases, review.file, { unitId: 'unit', exchangeSha256: changed.sha256, reviewer: 'second fixture reader', authority: 'AI',
      decisions: exchanges.map(e => ({ mode: e.mode, decision: 'supported', scoreRationale: 'method', individualCorrection: 'specific missed step', nextAction: 'completion' })) })
    writeCases([{ ...record, feedback: { exchange: changed, review: changedReview } }])
    assert.match(check().learnerFeedback.reason ?? '', error)
  }
  const inflated = put(cases, exchange.file, { unitId: 'unit', contextSha256, observer: 'fixture host', source: 'synthetic test transcript',
    records: exchanges.map(e => ({ ...e, retryScore: 3 })) })
  const newReview = put(cases, review.file, { unitId: 'unit', exchangeSha256: inflated.sha256, reviewer: 'second fixture reader', authority: 'AI',
    decisions: exchanges.map(e => ({ mode: e.mode, decision: 'supported', scoreRationale: 'method', individualCorrection: 'specific missed step', nextAction: 'completion' })) })
  writeCases([{ ...record, feedback: { exchange: inflated, review: newReview } }])
  assert.match(check().learnerFeedback.reason ?? '', /Retry score outside/)
  const unbound = put(cases, exchange.file, { unitId: 'unit', contextSha256, observer: 'fixture host', source: 'headless connector', sourceCommit: 'd34db33f',
    records: exchanges.map(e => ({ ...e, loadedPlugin: { name: 'changed', version: '0' } })) })
  const unboundReview = put(cases, review.file, { unitId: 'unit', exchangeSha256: unbound.sha256, reviewer: 'second fixture reader', authority: 'AI',
    decisions: exchanges.map(e => ({ mode: e.mode, decision: 'supported', scoreRationale: 'method', individualCorrection: 'specific missed step', nextAction: 'completion' })) })
  writeCases([{ ...record, feedback: { exchange: unbound, review: unboundReview } }])
  assert.match(check().learnerFeedback.reason ?? '', /Missing the backend sources for the headless exchange/)
  const historicalSources = { ...backendSources, 'service/LearnerService.java': sha('previous backend source') }
  writeCases([{ ...record, feedback: { exchange: unbound, review: unboundReview, backendSources: historicalSources } }])
  const archived = check().learnerFeedback
  assert.equal(archived.state, 'open')
  assert.deepEqual(archived.historicalEvidence, { sourceCommit: 'd34db33f', exchange: unbound, independentReview: unboundReview,
    changedBackendSource: 'service/LearnerService.java' })
  put(cases, review.file, 'replaced judgment')
  assert.equal(check().learnerFeedback.state, 'open')
  writeCases([{ ...record, actions: [record.actions[0], { ...record.actions[1], firstUse: {} }] }])
  assert.equal(check().firstUse.state, 'open')
  writeCases([record, record]); assert.match(check().teaching.reason ?? '', /Ambiguous/)
  writeCases([]); assert.match(check().teaching.reason ?? '', /Missing/)
  writeCases([{ ...record, readings: { ...record.readings, readerA: record.readings.readerB } }]); assert.equal(check().teaching.state, 'open')
  writeCases([record])
  const changed = structuredClone(course); changed.goals[2].description = 'changed'
  assert.equal(check(changed).teaching.state, 'open'); assert.equal(check(changed).walks[0].state, 'open')
  const routeSource = 'service/LearnerService.java'
  put(backend, routeSource, 'changed implementation of subject continuation')
  assert(check().walks.every(w => w.state === 'open' && w.reason?.includes('Walkthrough backend changed')))
  put(backend, routeSource, 'recorded ' + routeSource)
  assert(check().walks.every(w => w.state === 'verified'))
  index.manual = put(cases, 'manual.json', { ...trace, goalOrder: ['open','b','a','exam'] }); writeIndex()
  assert.match(check().walks[0].reason ?? '', /Preparation not shown/); assert.equal(check().walks[1].state, 'verified')
  index.manual = put(cases, 'manual.json', { ...trace, autoPilot: true }); writeIndex()
  assert.match(check().walks[0].reason ?? '', /Wrong AutoPilot mode/)
  rmSync(join(cases, 'autopilot.json')); assert.equal(check().walks[1].state, 'open')
  assert.notEqual(check().didacticReview, 'accepted')
  // A group owns its opening. Each child retains its own independent teaching, assessment and exchange.
  const groupGoal = { ...ordinary('group'), type: 'cluster', semanticKind: 'programStructure',
    contains: ['group-opening','unit'], learningUnit: { promise: 'Überblick', promiseEn: 'Overview', revision: 'v1' } }
  const groupOpening = { ...ordinary('group-opening'), semanticKind: 'orientation' }
  const groupCourse = { ...course, goals: [groupGoal, groupOpening, ...goals] } as SkillLandscape
  const projectedGroup = { id: 'group', openingGoalId: 'group-opening', ownGoalIds: ['group-opening'], childUnitIds: ['unit'] } as ProjectedCatalogUnit
  const projectedChild = { ...projected, parentUnitId: 'group' }
  const groupUnits = [projectedGroup, projectedChild]
  const currentContext = (landscape: SkillLandscape, id: string) => {
    const byId = new Map(landscape.goals.map(g => [g.id,g]))
    return linearAlgebraUnitContext(byId, byId.get(id)!, fixture)
  }
  const groupRecord = { unitId: 'group', contextSha256: currentContext(groupCourse, 'group'), entryAndOutcome: 'orientation only',
    coreAndExtensions: 'one assessed child', readings: {
      readerA: { ...put(cases, 'group-review-a.md', 'Group scope and child paper, A'), contextSha256: currentContext(groupCourse, 'group') },
      readerB: { ...put(cases, 'group-review-b.md', 'Initial independent reading B'), contextSha256: sha('original group edition') },
      followupB: { ...put(cases, 'group-followup-b.md', 'B verified the changed orientation'), contextSha256: currentContext(groupCourse, 'group') } },
    children: [{ unitId: 'unit', openingGoalId: 'open', promise: 'p', promiseEn: 'p', assessments: [{
      goalId: 'exam', examSha256: digest(exam), performances: [{ goalId: 'b', performanceDe: 'Herleiten', performanceEn: 'Derive', criteria: ['method'] }] }] }] }
  const childContext = currentContext(groupCourse, 'unit')
  const childExchange = put(cases, 'unit-feedback.json', { unitId: 'unit', contextSha256: childContext,
    observer: 'fixture host', sourceCommit: 'd34db33f', source: 'synthetic conversation', records: exchanges })
  const childReview = put(cases, 'unit-feedback-review.json', { unitId: 'unit', exchangeSha256: childExchange.sha256,
    reviewer: 'second reader', authority: 'AI', decisions: exchanges.map(e => ({ mode: e.mode, decision: 'supported',
      scoreRationale: 'method missing', individualCorrection: 'explain the method', nextAction: 'course complete' })) })
  const childCase = { ...record, contextSha256: childContext, feedback: { exchange: childExchange, review: childReview } }
  const groupTrace = { ...trace, goalOrder: ['group-opening',...trace.goalOrder], masteredGoals: 5,
    goalBindings: Object.fromEntries(groupCourse.goals.map(g => [g.id,digest(g)])) }
  const groupRuns = (order = groupTrace.goalOrder, observedAssessments = groupTrace.assessments) => {
    index.manual = put(cases,'manual.json',{ ...groupTrace,goalOrder: order,assessments: observedAssessments })
    index.autopilot = put(cases,'autopilot.json',{ ...groupTrace,autoPilot: true })
    writeIndex()
  }
  const groupCases = (value: typeof groupRecord) => put(cases, 'groups.json', { schemaVersion: 1, landscapeId: 'course', groups: [value] })
  const childIndex = (id: string) => put(readings, 'review-index.json', { landscapeId: 'course', reviews: [{ unitId: 'unit', contextSha256: id, ...source }] })
  const groupCheck = (landscape = groupCourse, units = groupUnits) => reviewAlgebraUnits(landscape, units, fixture, join(fixture, runner.file))
  groupRuns(); groupCases(groupRecord); childIndex(childContext); writeCases([childCase])
  const [acceptedGroup,acceptedChild] = groupCheck()
  assert.equal(acceptedGroup.didacticReview, 'accepted')
  assert.equal(acceptedChild.didacticReview, 'accepted')
  assert.equal(acceptedGroup.learnerFeedback.state, 'notApplicable')
  assert.equal(acceptedGroup.assessments.state, 'notApplicable')
  assert.deepEqual(acceptedGroup.teaching.profileEvidence, [])
  assert.equal(acceptedGroup.walks[0].state, 'verified')

  const currentReaderB = { ...groupRecord.readings.readerB, contextSha256: groupRecord.contextSha256 }
  put(cases, 'groups.json', { schemaVersion: 1, landscapeId: 'course', groups: [{ ...groupRecord,
    readings: { readerA: groupRecord.readings.readerA, readerB: currentReaderB } }] })
  assert.equal(groupCheck()[0].didacticReview, 'accepted')
  put(cases, 'groups.json', { schemaVersion: 1, landscapeId: 'course', groups: [{ ...groupRecord,
    readings: { readerA: groupRecord.readings.readerA, readerB: groupRecord.readings.readerB } }] })
  assert.match(groupCheck()[0].teaching.reason ?? '', /Reader B covered another orientation edition/)
  const withoutChild = structuredClone(groupRecord)
  withoutChild.children = []
  groupCases(withoutChild)
  assert.match(groupCheck()[0].teaching.reason ?? '', /Incomplete group child inventory/)
  const withoutAction = structuredClone(groupRecord)
  withoutAction.children[0].assessments[0].performances = []
  groupCases(withoutAction)
  assert.match(groupCheck()[0].teaching.reason ?? '', /Missing individual child performance/)
  const changedBinding = structuredClone(groupRecord)
  changedBinding.children[0].assessments[0].performances[0].criteria = ['invented']
  groupCases(changedBinding)
  assert.match(groupCheck()[0].teaching.reason ?? '', /Missing current performance criterion/)
  groupCases(groupRecord)
  const changedChildPromise = structuredClone(groupCourse)
  changedChildPromise.goals.find(g => g.id === 'unit')!.learningUnit!.promiseEn = 'New teaching promise'
  assert.match(groupCheck(changedChildPromise)[0].teaching.reason ?? '', /Changed English child promise/)

  groupRuns(['group-opening','a','b','exam'])
  assert.match(groupCheck()[0].walks[0].reason ?? '', /Missing unit opening in walkthrough/)
  assert.equal(groupCheck()[0].walks[1].state, 'verified')
  groupRuns(groupTrace.goalOrder, {} as typeof groupTrace.assessments)
  assert.match(groupCheck()[0].walks[0].reason ?? '', /Missing pause, resumption, or retry/)
  groupRuns()
  writeCases([{ ...childCase, feedback: undefined }])
  const [waiting, openChild] = groupCheck()
  assert.equal(openChild.didacticReview, 'reviewedWithOpenFeedback')
  assert.equal(waiting.didacticReview, 'awaitingChildReviews')
  assert.deepEqual(waiting.openChildUnitIds, ['unit'])

  const mixed = structuredClone(groupCourse)
  mixed.goals.push({ ...goals[2], ...ordinary('synthesis') } as LearningGoal,
    { ...ordinary('group-exam', ['synthesis']), semanticKind: 'practiceAssessment',
      examData: { ...exam, coveredGoalIds: ['synthesis'] } } as unknown as LearningGoal)
  mixed.goals[0].contains.push('synthesis','group-exam')
  const mixedView = { ...projectedGroup, ownGoalIds: [...projectedGroup.ownGoalIds,'synthesis','group-exam'] }
  const mixedReview = groupCheck(mixed, [mixedView,projectedChild])[0]
  assert.equal(mixedReview.role, 'includesChildUnits')
  assert.equal(mixedReview.teaching.state, 'open')
  assert.equal(mixedReview.learnerFeedback.state, 'open')
  assert.equal(mixedReview.assessments.state, 'open')

  const changedOpening = structuredClone(groupCourse)
  changedOpening.goals.find(g => g.id === 'group-opening')!.description = 'A revised explanation of navigation'
  const newer = currentContext(changedOpening, 'unit')
  assert.notEqual(newer, childContext)
  writeCases([{ ...childCase, contextSha256: newer }]); childIndex(newer)
  const historical = groupCheck(changedOpening)[1].learnerFeedback
  assert.equal(historical.state, 'open')
  assert.deepEqual(historical.historicalEvidence, { sourceCommit: 'd34db33f', exchange: childExchange,
    independentReview: childReview, observedContextSha256: childContext, currentContextSha256: newer })

  const sampleTurn = (phase: string, before: number, after: number, activeGoalId: string | null, calls: string[], text: string) => ({
    phase, learnerMessage: 'sample ' + phase, coachMessages: [text], verifiedExamPassCountBefore: before, verifiedExamPassCount: after,
    activeGoalId, calls: ['get_skillpilot_context', ...calls], storedScores: after ? [20] : [], completionChoices: phase === 'retry' ? ['Weiterlernen: Next'] : [] })
  const codex = { ...exchanges[0], provider: 'openai', runtime: 'codex-cli-loopback-h2', autoPilot: false, mode: 'manual' as const,
    archiveSha256: 'a'.repeat(64), hostVersion: 'codex-cli 1.0.0', examGoalId: 'exam', entryActiveGoalId: 'exam', entryVerifiedExamPassCount: 0,
    startedAt: '2026-12-13T08:00:00Z', completedAt: '2026-12-13T08:01:00Z', retryScore: 20, firstScore: 12, nextFrontierGoalIds: ['next'],
    savedPass: { earnedPoints: 20, maxPoints: 20, passingPoints: 17, fingerprint: exchanges[0].materialFingerprint, taskRevision: sha('task'), rubricRevision: sha('rubric') },
    sourceFiles: {}, turns: [sampleTurn('present',0,0,'exam',[],'the exam'),sampleTurn('fail',0,0,'exam',['get_skillpilot_exam_evaluation'],'12 von 20 Punkten'),
      sampleTurn('retry',0,1,null,['get_skillpilot_exam_evaluation','set_skillpilot_mastery'],'20/20'),
      sampleTurn('continue',1,1,'next',['choose_skillpilot_completion_route'],'next lesson')] }
  const nativeExam = { id: 'exam', examData: { scoring: { maxPoints: 20, passingPoints: 17 } } } as LearningGoal
  const next = { id: 'next', title: 'Next' } as LearningGoal
  const u1Observer = 'OpenAiDeCoachEndToEndIntegrationTest.codexAlgebraU1ExamFeedback'
  const u6bObserver = 'OpenAiCodexCaseIntegrationTest.observeSelectedExam(u6b-graph)'
  const u6bId = '0913a6db-1ef8-5a3b-964c-cb8079928ab2'
  const caseDir = join(repository, 'backend/src/test/resources/openai-codex')
  mkdirSync(caseDir, { recursive: true })
  writeFileSync(join(caseDir,'u6b-graph.json'), JSON.stringify({unitId: u6bId}))
  writeFileSync(join(caseDir,'second-exam.json'), JSON.stringify({unitId: 'other-unit'}))
  const observer = (slug: string) => 'OpenAiCodexCaseIntegrationTest.observeSelectedExam(' + slug + ')'
  const harness = (unit: string, name: string) => openAiExamHarnessSources(repository, unit, name)
  assert.throws(() => harness(u6bId, u1Observer), /observer is not bound/)
  for (const slug of ['../u6b-graph', '/u6b-graph', 'wrong.json', 'x'.repeat(49), 'x--y', 'a\nb']) {
    assert.throws(() => harness(u6bId, observer(slug)), /observer is not bound/)
  }
  assert.throws(() => harness(u6bId, observer('missing-case')), /Missing or indirect/)
  assert.throws(() => harness(u6bId, observer('second-exam')), /another unit/)
  assert(harness('other-unit', observer('second-exam')).includes('backend/src/test/resources/openai-codex/second-exam.json'))
  const u6bHarness = harness(u6bId, u6bObserver)
  assert(u6bHarness.includes('backend/src/test/resources/openai-codex/u6b-graph.json'))
  assert(!u6bHarness.some(path => path.endsWith('OpenAiDeCoachEndToEndIntegrationTest.java')))
  const u1Harness = harness('7306eed2-7efa-5f27-a91f-af2443aa26ca', u1Observer)
  assert(u1Harness.some(path => path.endsWith('OpenAiDeCoachEndToEndIntegrationTest.java')))
  assert(!u1Harness.some(path => path.endsWith('u6b-graph.json')))
  const prepared = { unitId: u6bId, examId: 'exam', phaseMessages: { present: 'entry', fail: 'first', retry: 'corrected', continue: 'next' } }
  const caseTurns = Object.entries(prepared.phaseMessages).map(([phase, learnerMessage]) => ({ phase, learnerMessage }))
  checkPreparedExamTurns(u6bId, 'exam', caseTurns, prepared)
  assert.throws(() => checkPreparedExamTurns(u6bId, 'another', caseTurns, prepared), /another exam/)
  assert.throws(() => checkPreparedExamTurns(u6bId, 'exam', caseTurns, { ...prepared, phaseMessages: { ...prepared.phaseMessages, fail: 'different work' } }), /learner turns differ/)
  const sourcePath = 'backend/src/test/resources/openai-codex/u6b-graph.json'
  const selected = { ...codex, assessmentId: 'exam', caseFile: sourcePath, observer: u6bObserver, unitId: u6bId,
    turns: codex.turns.map((t, i) => ({...t, learnerMessage: caseTurns[i].learnerMessage})) }
  const checkSelected = (x = selected) => checkSelectedExamSource(x, u6bObserver, u6bId, sourcePath, prepared)
  checkSelected()
  assert.throws(() => checkSelected({ ...selected, caseFile: 'backend/src/test/resources/openai-codex/second-exam.json' }), /case source differs/)
  assert.throws(() => checkSelected({ ...selected, unitId: 'other-unit' }), /another unit/)
  assert.throws(() => checkSelected({ ...selected, assessmentId: 'other-exam' }), /another exam/)
  assert.throws(() => checkSelected({ ...selected, observer: observer('second-exam') }), /observer differs/)
  const verify = (r = codex, archive = codex.archiveSha256) => checkCodexExamObservation(r, nativeExam, next, archive)
  verify()
  const scoredTable = (headline: string, total: string) => {
    const sample = structuredClone(codex)
    sample.turns[1].coachMessages = [headline + '\n|---|---:|---:|\n' + total]
    return sample
  }
  const header = '| Aufgabe | Erreicht | Möglich |'
  const total = '| **Gesamt** | **12** | **20** |'
  verify(scoredTable(header, total))
  for (const observed of ['| Aufgabe | Erreicht | Maximal |', '| Teilaufgabe | Erreicht | Möglich |']) {
    verify(scoredTable(observed, total))
    for (const wrongRow of ['| Bestehensgrenze | 12 | 20 |', '| Teilaufgabe 1 | 12/20 | 20 |', '| Gesamt | 12 | 20 | 12 |']) {
      assert.throws(() => verify(scoredTable(observed, wrongRow)), /reported verdict/)
    }
  }
  for (const unsupported of ['| Aufgabe | Maximal | Erreicht |', '| Teilaufgabe | Möglich | Erreicht |', '| Aufgabe | Grenze | Maximal |']) {
    assert.throws(() => verify(scoredTable(unsupported, total)), /reported verdict/)
  }
  const adjacent = scoredTable(header, '| Kriterium 1 | 5 | 7 |\n| Sonstiges | Grenze | Maximal |\n|---|---:|---:|\n' + total)
  assert.throws(() => verify(adjacent), /reported verdict/)
  assert.throws(() => verify(scoredTable(header, total + '\n| Gesamt | 13 | 20 |')), /reported verdict/)
  const pointsTable = (row: string) => {
    const sample = structuredClone(codex)
    sample.turns[1].coachMessages = ['| Bewertung | Punkte |\n|---|---:|\n' + row]
    return sample
  }
  verify(pointsTable('| **Gesamtergebnis** | **12 / 20** |\n| Bestehensgrenze | 17 / 20 |'))
  for (const wrong of ['| Bestehensgrenze | 12 / 20 |', '| Aufgabe 1 | 12 / 20 |', '| Gesamtergebnis | 12 / 20,5 |',
    '| Gesamtergebnis | 12 / 20 / 1 |']) {
    assert.throws(() => verify(pointsTable(wrong)), /reported verdict/)
  }
  const threshold = structuredClone(codex)
  for (const label of ['Bestehensgrenze: **12 von 20 Punkten**', 'Die Bestehensgrenze liegt bei 12/20.',
    '| Teilaufgabe 1 | 12/20', 'Bestehensgrenze | 12/20 |']) {
    threshold.turns[1].coachMessages = [label]
    assert.throws(() => verify(threshold), /reported verdict/)
  }
  verify(scoredTable(header, '| Gesamt | 12,000 | 20,00 |'))
  assert.throws(() => verify(scoredTable(header, '| Gesamt | 12,001 | 20,00 |')), /reported verdict/)
  assert.throws(() => verify(scoredTable(header, '| Gesamt | 12,00 Punkte | 20,00 |')), /reported verdict/)
  const wrongDenominator = structuredClone(codex)
  wrongDenominator.turns[1].coachMessages = ['12/20,5']
  assert.throws(() => verify(wrongDenominator), /reported verdict/)
  assert.throws(() => verify(scoredTable('| Aufgabe | Möglich | Erreicht |', total)), /reported verdict/)
  assert.throws(() => verify(scoredTable(header, '| Kriterium 1 | 12 | 20 |')), /reported verdict/)
  assert.throws(() => verify(scoredTable(header, '| Gesamt | 12 | 19 |')), /reported verdict/)
  assert.throws(() => verify(codex, 'b'.repeat(64)), /verified ZIP/)
  assert.throws(() => verify({ ...codex, completedAt: '' }), /Incomplete/)
  assert.throws(() => verify({ ...codex, firstScore: 2 }), /reported verdict/)
  assert.throws(() => verify({ ...codex, autoPilot: true }), /AutoPilot/)
  for (const [which, changes, error] of [
    [1, { calls: ['get_skillpilot_context'] }, /failed-attempt grading/],
    [2, { storedScores: [] }, /stored H2 points/i],
    [2, { completionChoices: [] }, /successor/],
    [3, { verifiedExamPassCountBefore: 0 }, /Disconnected/],
  ] as const) {
    const altered = structuredClone(codex)
    Object.assign(altered.turns[which], changes)
    assert.throws(() => verify(altered), error)
  }
  console.log('Unit-level decisions require distinct current readings, complete first-use explanations, two ordered coach visits and individually reviewed feedback.')
} finally { rmSync(repository, { recursive: true, force: true }) }
