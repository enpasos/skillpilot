import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  buildGoalBookUnitChaptersModel,
  loadAnyGoalBookBuildInputs,
  loadGoalBookBuildInputs,
  parseAndValidateGoalBookModel,
  parseAndValidateGoalBookUnitChaptersModel,
  stableGoalBookJson,
  type GoalBookUnitChaptersBuildInput,
  type GoalBookUnitChaptersModel,
} from './goalBookModel'
import { parseGoalBookRuntimeModel } from '../src/utils/goalBookRuntime'
import { courseModelOf } from '../src/utils/catalogLearningUnits'
import { COMICS } from '../src/generated/comicIndex'

const REPOSITORY_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const COURSE_PATH = 'curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'
const sha256 = (bytes: Uint8Array | string) => `sha256:${createHash('sha256').update(bytes).digest('hex')}`
export const UNIT_FIXTURE_FIGURE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><line x1="0" y1="0" x2="4" y2="4" stroke="black"/></svg>'
export const UNIT_FIXTURE_FIGURE_URL = '/assets/goal-visualizations/fixture-course/a-1.svg'
const SOLUTION = 'The secret solution: x = 7.'
/** The idea comic of goal a-1, in both languages, as the app's comic index carries it; the other goals have none. */
export const UNIT_FIXTURE_COMIC = {
  goalId: 'a-1',
  firstLanguage: 'de',
  pages: {
    de: { title: 'Ein Comic zu a-1', path: '/comics/fixture-course/u1/a-1', pdfPath: '/comics/fixture-course/u1/u1-01-a-1.de.oer.pdf' },
    en: { title: 'A comic on a-1', path: '/comics/fixture-course/u1/a-1/en', pdfPath: '/comics/fixture-course/u1/u1-01-a-1.en.oer.pdf' },
  },
}

const OCW = { resourceType: 'webpage', provider: 'MIT OpenCourseWare', license: 'CC BY-NC-SA 4.0' }
/** One printable review link among links that stay online: solutions (by type, title or URL), unsectioned, video. */
const PART_PRACTICE_LINKS = [
  { type: 'practice', ...OCW, sections: ['00:09.050–42:43.470'], title: 'Lecture 9 · Part review', url: 'https://ocw.mit.edu/lecture-9/' },
  { type: 'practice', ...OCW, sections: ['Problem 1'], title: 'Part exam with solutions', url: 'https://ocw.mit.edu/exam-key/' },
  { type: 'practice', ...OCW, sections: ['Problem 1'], title: 'Part exam key', url: 'https://ocw.mit.edu/exam_answers.pdf' },
  { type: 'practice', ...OCW, title: 'Assignments', url: 'https://ocw.mit.edu/assignments/' },
  { type: 'practice', ...OCW, resourceType: 'video', sections: ['00:09.050–42:43.470'], title: 'Lecture 9 · video', url: 'https://www.youtube.com/watch?v=y' },
  { type: 'solution', ...OCW, sections: ['Problem 1'], title: 'Part exam key', url: 'https://ocw.mit.edu/key/' },
  // The course designates /key/ as a solution: a second entry to it stays online whatever its type or title.
  { type: 'practice', ...OCW, sections: ['Problem 1'], title: 'Part exam · review sheet', url: 'https://ocw.mit.edu/key' },
  { type: 'practice', ...OCW, sections: ['Problem 1'], title: 'Musterlösung · Exam key', url: 'https://ocw.mit.edu/sheet/' },
]

const atom = (id: string, semanticKind: string, extra: Record<string, unknown> = {}) => ({
  id, title: `Goal ${id}`, description: `The learner can do ${id}.`, type: 'atomic', semanticKind,
  contains: [], requires: [], ...extra,
})

const fixtureLandscape = () => ({
  landscapeId: 'fixture-course',
  title: 'Fixture course',
  locale: 'en-US',
  learningUnitCoverage: 'complete',
  programUnits: [
    { id: 'u1', kind: 'learningUnit', label: 'Unit one', labelEn: 'Unit one', promise: 'Do one.', promiseEn: 'Do one.',
      parentUnitId: 'part', order: 1 },
    { id: 'part', kind: 'learningUnit', label: 'Part', labelEn: 'Part', promise: 'Combine.', promiseEn: 'Combine.', order: 0 },
  ],
  goalPlacements: [['o-part', 'part'], ['link', 'part'], ['deck', 'part'], ['exam', 'part'], ['o-1', 'u1'], ['a-1', 'u1'],
    ['a-2', 'u1'], ['task', 'u1']].map(([goalId, unitId]) => ({ goalId, unitId, relation: 'own' })),
  goals: [
    { id: 'tree', title: 'Tree', description: 'Structure.', type: 'cluster', semanticKind: 'programStructure',
      contains: ['part-node'], requires: [] },
    // The part's structure node: its atomic children are exactly the part's own goals.
    { id: 'part-node', title: 'Part', description: 'Part structure.', type: 'cluster', semanticKind: 'programStructure',
      contains: ['o-part', 'link', 'deck', 'exam', 'unit-node'], requires: [], resourceLinks: PART_PRACTICE_LINKS },
    { id: 'unit-node', title: 'Unit one', description: 'Unit structure.', type: 'cluster', semanticKind: 'programStructure',
      contains: ['o-1', 'a-1', 'a-2', 'task'], requires: [] },
    atom('o-part', 'orientation', { description: 'Part opening: what the part builds towards.' }),
    atom('link', 'curricularAtomic', { requires: ['a-2'] }),
    atom('deck', 'memory'),
    atom('exam', 'practiceAssessment', { requires: ['link'], examData: {
      reviewStatus: 'released', coveredGoalIds: ['link', 'a-1'], taskContent: 'Solve the part task.',
      solutionContent: SOLUTION, scoring: { maxPoints: 10, passingPoints: 8, steps: [{ id: 's', points: 10, description: SOLUTION }] },
    } }),
    atom('o-1', 'orientation', { description: 'Unit opening.' }),
    atom('a-2', 'curricularAtomic', { requires: ['a-1'] }),
    atom('a-1', 'curricularAtomic', { resourceLinks: [
      { type: 'goal-visualization', resourceType: 'image', role: 'primary', skillpilotId: 'a-1', title: 'Figure',
        url: UNIT_FIXTURE_FIGURE_URL, altText: 'A line.' },
      { type: 'concept', resourceType: 'webpage', provider: 'MIT OpenCourseWare', license: 'CC BY-NC-SA 4.0',
        sections: ['02:27.990–04:13.790'], title: 'Lecture 1 · lecture page', url: 'https://ocw.mit.edu/lecture-1/' },
      { type: 'concept', resourceType: 'video', provider: 'MIT OpenCourseWare', license: 'CC BY-NC-SA 4.0',
        sections: ['02:27.990–04:13.790'], title: 'Lecture 1 · 02:27.990–04:13.790', url: 'https://www.youtube.com/watch?v=x' },
      { type: 'concept', resourceType: 'webpage', provider: 'MIT OpenCourseWare', license: 'CC BY-NC-SA 4.0',
        title: 'Course home', url: 'https://ocw.mit.edu/' },
    ] }),
    atom('task', 'practiceAssessment', { requires: ['a-2'], examData: {
      reviewStatus: 'released', coveredGoalIds: ['a-2', 'a-1'], taskContent: 'Solve the unit task.',
      solutionContent: SOLUTION, scoring: { maxPoints: 6, passingPoints: 5, steps: [] },
    } }),
  ],
})

const qaRecord = (goalId: string, imageUrl: string, publicAssetPath: string, assetSha256: string) => ({
  goalId, landscapeId: 'fixture-course', visualizationState: 'available', imageUrl, publicAssetPath, assetSha256,
  humanApproved: 'no', humanIssueIdentified: 'no', aiApproved: 'no', aiApprovedAssetSha256: '', aiReviewedAt: null,
})

/** The build input of a small nested course (a part with one unit), to adapt in other suites. */
export const unitChaptersFixtureInput = (): GoalBookUnitChaptersBuildInput => fixtureInput()

const fixtureInput = (): GoalBookUnitChaptersBuildInput => ({
  landscape: fixtureLandscape(),
  goalVisualizationQa: { records: [qaRecord('a-1', UNIT_FIXTURE_FIGURE_URL,
    `curricula/fixture/static${UNIT_FIXTURE_FIGURE_URL}`, sha256(UNIT_FIXTURE_FIGURE))] },
  goalVisualizationAssetDigests: { [UNIT_FIXTURE_FIGURE_URL]: sha256(UNIT_FIXTURE_FIGURE) },
  evidenceReviewSources: [],
  comics: [UNIT_FIXTURE_COMIC],
  config: {
    edition: 'unit-chapters-v1',
    bookId: 'fixture-course-book',
    title: 'Fixture course book',
    landscapePath: 'curricula/fixture/course.json',
    goalVisualizationQaPath: 'curricula/fixture/goal-visualization-qa.json',
    publicationMode: 'review',
    atlasBaseUrl: 'https://skillpilot.com/lernzielbuch',
    evidenceReviewPaths: [],
  },
})

/** The fixture course whose first goal requires a goal of the registered Mathematics book (another edition). */
export const unitChaptersCrossSubjectFixtureModel = (): GoalBookUnitChaptersModel => {
  const mathematics = { landscapeId: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', title: 'Mathematik', locale: 'de-DE',
    goals: [{ id: 'math-goal', title: 'Ein Ziel der Mathematik', description: 'Die lernende Person kann rechnen.', type: 'atomic',
      contains: [], requires: [] }] }
  const input = withGoal(fixtureInput(), 'a-1', (goal) => { goal.requires = ['math-goal'] })
  input.externalLandscapeSources = [{ path: 'curricula/fixture/mathematics.json', landscape: mathematics }]
  input.config = { ...input.config, externalLandscapePaths: ['curricula/fixture/mathematics.json'] }
  return buildGoalBookUnitChaptersModel(input)
}

/** A small nested course book (a part with one unit), for the runtime, renderer and publication suites. */
/** Mixed external-link labels for the PDF and browser tests. Keep the shared source fixture intact. */
export function addFormulaMaterialTitles(goals: Array<Record<string, unknown>>) {
  const labels = new Map([
    ['https://ocw.mit.edu/lecture-1/', 'Lecture 1 · Solving $A\\mathbf{x}=\\mathbf{0}$ & comparing <rows> for $5'],
    ['https://ocw.mit.edu/lecture-9/', 'Lecture 9 · *Practice* with $R$ <review>'],
  ])
  for (const goal of goals) {
    if (!Array.isArray(goal.resourceLinks)) continue
    goal.resourceLinks = goal.resourceLinks.map(link => labels.has(link.url)
      ? { ...link, title: labels.get(link.url) } : link)
  }
}

export const unitChaptersFixtureModel = (change?: (landscape: { goals: Array<Record<string, unknown>> }) => void): GoalBookUnitChaptersModel => {
  const input = fixtureInput()
  change?.(input.landscape as { goals: Array<Record<string, unknown>> })
  return buildGoalBookUnitChaptersModel(input)
}

const withGoal = (input: GoalBookUnitChaptersBuildInput, goalId: string, change: (goal: Record<string, unknown>) => void) => {
  const copy = structuredClone(input)
  change((copy.landscape as { goals: Array<Record<string, unknown>> }).goals.find(({ id }) => id === goalId)!)
  return copy
}

/** Re-binds one changed page by its fingerprint, then the model by its digest. */
const restampPage = (model: GoalBookUnitChaptersModel, goalId: string): GoalBookUnitChaptersModel => {
  const page = model.pages.find((candidate) => candidate.goalId === goalId)!
  const { pageFingerprint: _old, ...rest } = page
  void _old
  page.pageFingerprint = `sha256:${createHash('sha256').update(stableGoalBookJson({
    modelSchemaVersion: model.schemaVersion, edition: model.book.edition, page: rest,
  })).digest('hex')}`
  return restamp(model)
}

const restamp = (model: GoalBookUnitChaptersModel): GoalBookUnitChaptersModel => {
  const { digest: _digest, ...rest } = model
  void _digest
  return { ...rest, digest: `sha256:${createHash('sha256').update(stableGoalBookJson(rest)).digest('hex')}` }
}

/** A course's own images: every linked image a review candidate, bound to its current bytes. */
export const reviewCandidateCourseQa = async (landscape: { landscapeId: string; goals: Array<Record<string, unknown>> }, courseRoot: string) => {
  const records: unknown[] = []
  const assetDigests: Record<string, string> = {}
  for (const goal of landscape.goals) {
    for (const link of (goal.resourceLinks as Array<Record<string, unknown>> | undefined) ?? []) {
      if (link.type !== 'goal-visualization' || link.role !== 'primary') continue
      const imageUrl = String(link.url)
      const publicAssetPath = `${courseRoot}/static${imageUrl}`
      const assetSha256 = sha256(await readFile(resolve(REPOSITORY_ROOT, publicAssetPath)))
      assetDigests[imageUrl] = assetSha256
      records.push({ ...qaRecord(String(goal.id), imageUrl, publicAssetPath, assetSha256), landscapeId: landscape.landscapeId })
    }
  }
  return { qa: { records }, assetDigests }
}

export const testGoalBookUnitChaptersModel = async (): Promise<void> => {
  const input = fixtureInput()
  const model = buildGoalBookUnitChaptersModel(input)
  assert.equal(stableGoalBookJson(model), stableGoalBookJson(buildGoalBookUnitChaptersModel(structuredClone(fixtureInput()))))
  parseAndValidateGoalBookUnitChaptersModel(JSON.stringify(model))
  assert.equal(model.schemaVersion, '1.2.0')
  assert.equal(model.book.edition, 'unit-chapters-v1')
  assert.equal(model.book.goalTextContinuation, true)
  assert.equal('viewId' in model.book, false, 'a unit-chapters book binds no navigation view')
  assert.equal(model.source.semanticKindSource, 'inline-goal-semantic-kind-v1')
  assert.deepEqual(model.pages.map(({ goalId, semanticKind }) => [goalId, semanticKind]), [
    ['a-1', 'curricularAtomic'], ['a-2', 'curricularAtomic'], ['task', 'practiceAssessment'],
    ['link', 'curricularAtomic'], ['exam', 'practiceAssessment'],
  ], 'the unit nested in the part comes before the part\'s integrating goal and exam; openings and the deck get no page')
  // The same units side by side: the part's integrating goal would come before the goal it requires.
  const flat = fixtureInput()
  ;(flat.landscape as { programUnits: Array<Record<string, unknown>> }).programUnits.forEach((unit) => { delete unit.parentUnitId })
  assert.throws(() => buildGoalBookUnitChaptersModel(flat), /GBU-008 link: Goal link would come before its prerequisite a-2/u)
  await testFixtureDetails(input, model)
  testLanguages(input)
  await testShippedCourse()
  console.log('Goal-book unit-chapters model tests passed (fixture, file loaders, shipped linear algebra course).')
}

const testFixtureDetails = async (input: GoalBookUnitChaptersBuildInput, model: GoalBookUnitChaptersModel): Promise<void> => {
  assert.deepEqual(model.chapters.map(({ chapterId, parentChapterId, pageNumbers }) => [chapterId, parentChapterId, pageNumbers]),
    [['unit:part', null, [1, 2, 3, 4, 5]], ['unit:u1', 'unit:part', [1, 2, 3]]])
  assert.deepEqual(model.pages[0].breadcrumbs, ['Part', 'Unit one'])
  assert.deepEqual(model.chapters[1].introduction, { promise: 'Do one.', opening: {
    goalId: 'o-1', title: 'Goal o-1', description: 'Unit opening.' }, practiceMaterial: [] })
  assert.deepEqual(model.chapters[0].introduction.practiceMaterial, [{ title: 'Lecture 9 · Part review',
    url: 'https://ocw.mit.edu/lecture-9/', provider: 'MIT OpenCourseWare', license: 'CC BY-NC-SA 4.0', sections: ['00:09.050–42:43.470'] }],
  'the part prints the sectioned practice link of its structure node; solutions by type, title or URL, unsectioned links and videos stay online')
  assert.equal(/key|answers/u.test(JSON.stringify(model.chapters)), false, 'no solution link reaches a chapter')
  assert.deepEqual(model.excludedTargetGoals.map(({ goalId, reason }) => [goalId, reason]),
    [['o-part', 'chapter-introduction'], ['deck', 'not-in-edition'], ['o-1', 'chapter-introduction']])
  assert.equal(model.book.projectedAtomicGoalCount, 8)
  const [a1, a2, task, link, exam] = model.pages
  assert.deepEqual(a1.linkedMaterial, [{ title: 'Lecture 1 · lecture page', url: 'https://ocw.mit.edu/lecture-1/',
    provider: 'MIT OpenCourseWare', license: 'CC BY-NC-SA 4.0', sections: ['02:27.990–04:13.790'] }],
  'a lecture passage keeps title, time range, provider, licence and URL; the video twin and section-less links stay online')
  assert.equal(a1.visualization?.url, UNIT_FIXTURE_FIGURE_URL)
  assert.equal(a1.visualization?.qaStatus, 'review_candidate')
  // The idea comic stands at its goal: page and sheet on skillpilot.com in the book's language; a goal without one has none.
  assert.deepEqual(a1.comic, { title: 'A comic on a-1', url: 'https://skillpilot.com/comics/fixture-course/u1/a-1/en',
    sheetUrl: 'https://skillpilot.com/comics/fixture-course/u1/u1-01-a-1.en.oer.pdf' })
  assert.deepEqual([a2, task, link, exam].map(({ comic }) => comic), [null, null, null, null])
  assert.equal(parseGoalBookRuntimeModel(JSON.parse(JSON.stringify(model))).pages[0].comic?.url, a1.comic?.url,
    'the browser reads the comic of a goal')
  const withoutComics = buildGoalBookUnitChaptersModel({ ...input, comics: [] })
  assert.equal(withoutComics.pages[0].comic, null)
  assert.notEqual(withoutComics.digest, model.digest, 'the comic is part of the page and of the book digest')
  assert.notEqual(withoutComics.pages[0].pageFingerprint, a1.pageFingerprint)
  assert.equal(withoutComics.pages[1].pageFingerprint, a2.pageFingerprint, 'a page without a comic is unchanged')
  const germanOnlyComic = buildGoalBookUnitChaptersModel({ ...input, comics: [{ ...UNIT_FIXTURE_COMIC,
    pages: { de: UNIT_FIXTURE_COMIC.pages.de } }] })
  assert.deepEqual(germanOnlyComic.pages[0].comic, { title: 'Ein Comic zu a-1', url: 'https://skillpilot.com/comics/fixture-course/u1/a-1',
    sheetUrl: 'https://skillpilot.com/comics/fixture-course/u1/u1-01-a-1.de.oer.pdf', lang: 'de' },
  'without a comic in the book\'s language the book links the comic\'s first language and names it')
  parseAndValidateGoalBookUnitChaptersModel(JSON.stringify(germanOnlyComic))
  assert.throws(() => buildGoalBookUnitChaptersModel({ ...input, comics: [UNIT_FIXTURE_COMIC, UNIT_FIXTURE_COMIC] }),
    /goal a-1 has two idea comics/u, 'a goal has at most one comic')
  assert.throws(() => buildGoalBookUnitChaptersModel({ ...input, comics: [{ ...UNIT_FIXTURE_COMIC, pages: { en: {
    ...UNIT_FIXTURE_COMIC.pages.en, path: '/lernzielbuch/a-1' } } }] }), /lies outside \/comics\//u)
  assert.deepEqual(a2.requires.map(({ goalId, pageNumber }) => [goalId, pageNumber]), [['a-1', 1]])
  assert.deepEqual(link.reverseRequires.map(({ goalId }) => goalId), ['exam'])
  assert.equal(a1.assessment, null)
  assert.deepEqual(task.assessment, {
    reviewStatus: 'released',
    coveredGoals: [
      { goalId: 'a-1', title: 'Goal a-1', anchor: 'goal-a-1', pageNumber: 1 },
      { goalId: 'a-2', title: 'Goal a-2', anchor: 'goal-a-2', pageNumber: 2 },
    ],
    maxPoints: 6,
    passingPoints: 5,
    task: 'Solve the unit task.',
  })
  assert.equal(exam.assessment?.reviewStatus, 'released')
  // A draft assessment gets no page until it is released, in review books too.
  const draft = buildGoalBookUnitChaptersModel(withGoal(input, 'exam', (goal) => {
    (goal.examData as Record<string, unknown>).reviewStatus = 'draft'
  }))
  assert.deepEqual(draft.pages.map(({ goalId }) => goalId), ['a-1', 'a-2', 'task', 'link'])
  assert.deepEqual(draft.excludedTargetGoals.find(({ goalId }) => goalId === 'exam'),
    { goalId: 'exam', title: 'Goal exam', semanticKind: 'practiceAssessment', reason: 'unreleased-assessment' })
  parseAndValidateGoalBookUnitChaptersModel(draft)
  assert.deepEqual(draft.pages.find(({ goalId }) => goalId === 'link')!.externalReverseRequires, [],
    'a draft assessment vanishes from the pages that it requires: no title, no link to an exclusion notice')
  assert.equal(draft.pages.some(({ externalPrerequisites, externalReverseRequires }) => (
    [...externalPrerequisites, ...externalReverseRequires].some(({ goalId }) => goalId === 'exam'))), false)
  const draftNamed = structuredClone(draft)
  draftNamed.pages.find(({ goalId }) => goalId === 'link')!.externalReverseRequires = [{ goalId: 'exam', title: 'Goal exam',
    canonicalUrl: 'https://skillpilot.com/lernzielbuch?landscape=fixture-course&edition=unit-chapters-v1#goal-exam' }]
  assert.throws(() => parseAndValidateGoalBookUnitChaptersModel(restampPage(draftNamed, 'link')), /names the unreleased assessment exam/u)

  // Fractional points are valid.
  const fractional = buildGoalBookUnitChaptersModel(withGoal(input, 'task', (goal) => {
    Object.assign(((goal.examData as Record<string, unknown>).scoring as Record<string, unknown>), { maxPoints: 6, passingPoints: 4.5 })
  }))
  assert.deepEqual([fractional.pages[2].assessment?.maxPoints, fractional.pages[2].assessment?.passingPoints], [6, 4.5])
  parseAndValidateGoalBookUnitChaptersModel(JSON.stringify(fractional))

  // Printed links: a text may link only the material the book prints with provider and licence, never a solution.
  const textLink = (url: string) => withGoal(input, 'task', (goal) => {
    (goal.examData as Record<string, unknown>).taskContent = `Solve the unit task; see [the sheet](${url}).`
  })
  assert.throws(() => buildGoalBookUnitChaptersModel(textLink('https://ocw.mit.edu/key/')), /task links a solution: https:\/\/ocw\.mit\.edu\/key\//u,
    'a task link to the designated solution URL is refused')
  assert.throws(() => buildGoalBookUnitChaptersModel(textLink('https://example.org/notes')),
    /links https:\/\/example\.org\/notes, which the book does not print as material with provider and licence/u,
    'a link to material the book does not print with provider and licence is refused')
  const linked = buildGoalBookUnitChaptersModel(textLink('https://ocw.mit.edu/lecture-1/'))
  assert.match(linked.pages[2].assessment!.task, /lecture-1/u, 'a link to printed material is kept')
  const unlisted = structuredClone(model)
  unlisted.pages[0].description = 'See https://example.org/answers.'
  assert.throws(() => parseAndValidateGoalBookUnitChaptersModel(restampPage(unlisted, 'a-1')), /links a solution/u)

  // A unit with an opening but no page of its own keeps its chapter for its introduction.
  const openingOnly = structuredClone(input)
  const openingCourse = openingOnly.landscape as { programUnits: Array<Record<string, unknown>>; goalPlacements: Array<Record<string, unknown>>;
    goals: Array<Record<string, unknown>> }
  openingCourse.programUnits.push({ id: 'u2', kind: 'learningUnit', label: 'Unit two', promise: 'Do two.', parentUnitId: 'part', order: 2 })
  openingCourse.goalPlacements.push({ goalId: 'o-2', unitId: 'u2', relation: 'own' })
  openingCourse.goals.push(atom('o-2', 'orientation', { description: 'Unit two opening.' }))
  ;(openingCourse.goals.find(({ id }) => id === 'tree')!.contains as string[]).push('o-2')
  const withOpeningOnly = buildGoalBookUnitChaptersModel(openingOnly)
  assert.deepEqual(withOpeningOnly.chapters.map(({ chapterId, goalIds }) => [chapterId, goalIds.length]),
    [['unit:part', 5], ['unit:u1', 3], ['unit:u2', 0]])
  assert.equal(withOpeningOnly.chapters[2].introduction.opening?.description, 'Unit two opening.')
  parseAndValidateGoalBookUnitChaptersModel(JSON.stringify(withOpeningOnly))

  // A goal of another subject links into that subject's book in its edition.
  const crossModel = unitChaptersCrossSubjectFixtureModel()
  assert.equal(crossModel.pages[0].externalPrerequisites[0].canonicalUrl,
    'https://skillpilot.com/lernzielbuch?landscape=68a8ac50-f5f5-4e24-8aa9-5e408ca01ced&edition=curricular-atomic-v1#goal-math-goal')
  parseAndValidateGoalBookUnitChaptersModel(JSON.stringify(crossModel))
  const ownEdition = structuredClone(crossModel)
  ownEdition.pages[0].externalPrerequisites[0].canonicalUrl = ownEdition.pages[0].externalPrerequisites[0].canonicalUrl!
    .replace('curricular-atomic-v1', 'unit-chapters-v1')
  assert.throws(() => parseAndValidateGoalBookUnitChaptersModel(restampPage(ownEdition, 'a-1')), /invalid external canonical URL/u)
  assert.equal(JSON.stringify(model).includes(SOLUTION), false, 'no solution and no scoring step reaches the book')
  assert.ok(exam.externalPrerequisites.length === 0 && link.externalPrerequisites.length === 0)

  // Public books: only approved images.
  const publicModel = buildGoalBookUnitChaptersModel({ ...input, config: { ...input.config, publicationMode: 'public' } })
  assert.equal(publicModel.pages[0].visualization, null, 'a review candidate image is withheld from a public book')

  // Fail closed on the course data.
  const refuse = (change: (copy: GoalBookUnitChaptersBuildInput) => GoalBookUnitChaptersBuildInput, pattern: RegExp) => {
    assert.throws(() => buildGoalBookUnitChaptersModel(change(structuredClone(input))), pattern)
  }
  refuse((copy) => { (copy.landscape as Record<string, unknown>).learningUnitCoverage = 'partial'; return copy }, /GBU-001/u)
  refuse((copy) => withGoal(copy, 'deck', (goal) => { delete goal.semanticKind }), /no supported inline semanticKind/u)
  refuse((copy) => withGoal(copy, 'task', (goal) => {
    (goal.examData as Record<string, unknown>).coveredGoalIds = ['link']
  }), /covers link, which has no earlier page/u)
  refuse((copy) => withGoal(copy, 'task', (goal) => {
    ((goal.examData as Record<string, unknown>).scoring as Record<string, unknown>).passingPoints = 7
  }), /pass mark above its points/u)
  refuse((copy) => withGoal(copy, 'task', (goal) => { delete goal.examData }), /examData must be an object/u)
  refuse((copy) => ({ ...copy, semanticKindLedger: {} }), /exactly when config.semanticKindLedgerPath/u)
  refuse((copy) => ({ ...copy, config: { ...copy.config, edition: 'curricular-atomic-v1' as never } }), /config.edition must be unit-chapters-v1/u)

  // The validator binds what the builder derived.
  const invalid = (change: (copy: GoalBookUnitChaptersModel) => void, pattern: RegExp) => {
    const copy = structuredClone(model)
    change(copy)
    assert.throws(() => parseAndValidateGoalBookUnitChaptersModel(restamp(copy)), pattern)
  }
  invalid((copy) => { copy.pages[2].assessment!.task = 'Changed task.' }, /stale pageFingerprint/u)
  invalid((copy) => { copy.pages[2].assessment!.coveredGoals[0].pageNumber = 2 }, /does not cover a-1 on an earlier page|stale pageFingerprint/u)
  invalid((copy) => { copy.chapters[1].introduction.promise = 'Other.' }, /unit chapter projection has stale fingerprint/u)
  invalid((copy) => { copy.excludedTargetGoals[1].reason = 'chapter-introduction' }, /contradict/u)
  invalid((copy) => { copy.chapters[0].introduction.practiceMaterial[0].url = 'https://ocw.mit.edu/final_solutions.pdf' }, /prints a solution link/u)
  invalid((copy) => { copy.excludedTargetGoals[1].reason = 'unreleased-assessment' }, /for kind memory/u)
  invalid((copy) => { (copy.pages[2].assessment as { reviewStatus: string }).reviewStatus = 'draft' }, /constant|unreleased assessment/u)
  invalid((copy) => { (copy.pages[0] as unknown as Record<string, unknown>).applicability = [] }, /closed JSON Schema/u)
  invalid((copy) => { (copy.book as unknown as Record<string, unknown>).viewId = 'a-view' }, /closed JSON Schema/u)
  invalid((copy) => { copy.pages[0].description = 'x'.repeat(20_001) }, /closed JSON Schema/u)
  invalid((copy) => { copy.pages[0].comic!.url = 'https://example.org/comics/a-1' }, /closed JSON Schema/u)
  invalid((copy) => { copy.pages[0].comic!.sheetUrl = 'https://skillpilot.com/comics/fixture-course/u1/a-1/en' }, /closed JSON Schema/u)
  const ownLanguageComic = structuredClone(model)
  ownLanguageComic.pages[0].comic = { ...ownLanguageComic.pages[0].comic!, lang: 'en' }
  assert.throws(() => parseAndValidateGoalBookUnitChaptersModel(restampPage(ownLanguageComic, 'a-1')), /comic with the book's own language/u)
  invalid((copy) => { copy.pages[1].comic = { ...copy.pages[0].comic! } }, /stale pageFingerprint/u)
  assert.throws(() => parseAndValidateGoalBookModel(model), /closed JSON Schema/u, 'the 1.1 contract does not accept the unit edition')

  // The file loaders: a course image beside its data, the edition dispatch, and the older loader's refusal.
  const root = await mkdtemp(join(tmpdir(), 'skillpilot-unit-goal-book.'))
  try {
    const write = async (path: string, value: string) => {
      await mkdir(dirname(join(root, path)), { recursive: true })
      await writeFile(join(root, path), value, 'utf8')
    }
    await write('curricula/fixture/course.json', JSON.stringify(input.landscape))
    await write(`curricula/fixture/static${UNIT_FIXTURE_FIGURE_URL}`, UNIT_FIXTURE_FIGURE)
    await write('curricula/fixture/goal-visualization-qa.json', JSON.stringify(input.goalVisualizationQa))
    await write('book.json', JSON.stringify({ schemaVersion: 1, ...input.config, outputPath: 'out/book-model.json' }))
    const loaded = await loadAnyGoalBookBuildInputs('book.json', root)
    assert.equal(loaded.model.digest, buildGoalBookUnitChaptersModel({ ...input, comics: COMICS }).digest,
      'the loader reads a course image from <course>/static and the comics from the app\'s comic index')
    assert.equal((loaded.model as GoalBookUnitChaptersModel).pages[0].comic, null, 'the comic index names no goal of the fixture course')
    await write('book-de.json', JSON.stringify({ schemaVersion: 1, ...input.config, language: 'de', outputPath: 'out/book-model.json' }))
    assert.equal((await loadAnyGoalBookBuildInputs('book-de.json', root)).model.book.locale, 'de-DE', 'the loader reads the book language')
    await write('book-fr.json', JSON.stringify({ schemaVersion: 1, ...input.config, language: 'fr', outputPath: 'out/book-model.json' }))
    await assert.rejects(loadAnyGoalBookBuildInputs('book-fr.json', root), /config\.language must be de or en/u)
    await assert.rejects(loadGoalBookBuildInputs('book.json', root), /use loadAnyGoalBookBuildInputs/u)
    await write('curricula/fixture/goal-visualization-qa.json', JSON.stringify({ records: [
      qaRecord('a-1', UNIT_FIXTURE_FIGURE_URL, `curricula/elsewhere${UNIT_FIXTURE_FIGURE_URL}`, sha256(UNIT_FIXTURE_FIGURE))] }))
    await write(`curricula/elsewhere${UNIT_FIXTURE_FIGURE_URL}`, UNIT_FIXTURE_FIGURE)
    await assert.rejects(loadAnyGoalBookBuildInputs('book.json', root), /publicAssetPath does not match imageUrl/u)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
}

/**
 * One course in two languages, the Gymnasium way: a converted unit carries German in the main fields
 * and its English text in the `*En` fields. The English edition reads `*En` and falls back to the main
 * field; the German edition reads the main fields, so an unconverted goal shows its English text.
 */
const testLanguages = (input: GoalBookUnitChaptersBuildInput): void => {
  const english = (copy: GoalBookUnitChaptersBuildInput) => buildGoalBookUnitChaptersModel({ ...copy, config: { ...copy.config, language: 'en' } })
  const german = (copy: GoalBookUnitChaptersBuildInput) => buildGoalBookUnitChaptersModel({ ...copy,
    config: { ...copy.config, bookId: 'fixture-course-book-de', title: 'Fixture-Kursbuch', language: 'de' } })
  assert.equal(english(input).digest, buildGoalBookUnitChaptersModel(input).digest,
    'an English-authored course gives the same English book with or without the configured language')
  const before = german(input)
  assert.equal(before.book.locale, 'de-DE', 'the German edition names its language although the course is still English')
  assert.deepEqual(before.pages.map(({ title }) => title), buildGoalBookUnitChaptersModel(input).pages.map(({ title }) => title),
    'before its conversion the German edition prints the English text')

  const converted = structuredClone(input)
  const course = converted.landscape as { programUnits: Array<Record<string, unknown>>; goals: Array<Record<string, unknown>> }
  Object.assign(course.programUnits.find(({ id }) => id === 'u1')!, { label: 'Einheit eins', promise: 'Mache eins.' })
  const a1 = course.goals.find(({ id }) => id === 'a-1')!
  Object.assign(a1, { title: 'Ziel a-1', titleEn: 'Goal a-1', description: 'Die lernende Person kann a-1.', descriptionEn: 'The learner can do a-1.' })
  const links = a1.resourceLinks as Array<Record<string, unknown>>
  Object.assign(links.find(({ type }) => type === 'goal-visualization')!, { altText: 'Eine Linie.', altTextEn: 'A line.' })
  Object.assign(links.find(({ title }) => title === 'Lecture 1 · lecture page')!, { lang: 'en', titleEn: 'Lecture 1 · lecture page (EN)' })
  Object.assign(course.goals.find(({ id }) => id === 'task')!.examData as Record<string, unknown>,
    { taskContent: 'Löse die Aufgabe der Einheit.', taskContentEn: 'Solve the unit task.' })
  const en = english(converted)
  const de = german(converted)
  parseAndValidateGoalBookUnitChaptersModel(JSON.stringify(en))
  parseAndValidateGoalBookUnitChaptersModel(JSON.stringify(de))
  assert.equal(parseGoalBookRuntimeModel(JSON.parse(JSON.stringify(de))).pages[0].linkedMaterial?.[0].lang, 'en',
    'the browser reads the language of foreign material')
  assert.deepEqual([en.book.locale, de.book.locale], ['en-US', 'de-DE'])
  assert.deepEqual([en.pages[0].title, de.pages[0].title], ['Goal a-1', 'Ziel a-1'])
  assert.deepEqual([en.pages[0].description, de.pages[0].description], ['The learner can do a-1.', 'Die lernende Person kann a-1.'])
  assert.deepEqual([en.pages[1].title, de.pages[1].title], ['Goal a-2', 'Goal a-2'], 'an unconverted goal keeps its English text in both')
  assert.deepEqual([en.pages[2].assessment?.task, de.pages[2].assessment?.task], ['Solve the unit task.', 'Löse die Aufgabe der Einheit.'])
  assert.deepEqual([en, de].map((model) => model.pages[2].assessment?.coveredGoals.map(({ title }) => title)),
    [['Goal a-1', 'Goal a-2'], ['Ziel a-1', 'Goal a-2']], 'references print the title of the book language')
  assert.deepEqual([en, de].map((model) => model.pages[1].requires.map(({ title }) => title)), [['Goal a-1'], ['Ziel a-1']])
  assert.deepEqual([en.pages[0].breadcrumbs, de.pages[0].breadcrumbs], [['Part', 'Unit one'], ['Part', 'Einheit eins']])
  assert.deepEqual([en.chapters[1].introduction.promise, de.chapters[1].introduction.promise], ['Do one.', 'Mache eins.'])
  assert.deepEqual([en.pages[0].visualization?.altText, de.pages[0].visualization?.altText], ['A line.', 'Eine Linie.'])
  assert.deepEqual([en, de].map((model) => [model.pages[0].comic?.title, model.pages[0].comic?.url, model.pages[0].comic?.lang]),
    [['A comic on a-1', 'https://skillpilot.com/comics/fixture-course/u1/a-1/en', undefined],
      ['Ein Comic zu a-1', 'https://skillpilot.com/comics/fixture-course/u1/a-1', undefined]], 'each edition links the comic in its language')
  assert.deepEqual([en, de].map((model) => model.pages[0].linkedMaterial.map(({ title, lang }) => [title, lang])),
    [[['Lecture 1 · lecture page (EN)', undefined]], [['Lecture 1 · lecture page', 'en']]],
  'English reads a link\'s English title; the German edition keeps the MIT title and marks the lecture as English')
  assert.equal(de.navigation.goalGraph.goals.find(({ id }) => id === 'a-1')?.title, 'Ziel a-1')
  assert.deepEqual(de.pages.map(({ goalId, goalFingerprint }) => [goalId, goalFingerprint]),
    en.pages.map(({ goalId, goalFingerprint }) => [goalId, goalFingerprint]),
    'both editions bind the same goals to the same fingerprint, which covers both languages')
  assert.notEqual(en.pages[0].goalFingerprint, buildGoalBookUnitChaptersModel(input).pages[0].goalFingerprint,
    'converting a goal changes its fingerprint')

  // A translated figure: German `url`, English `urlEn`, each with its own QA record bound to its own bytes
  // (the English one marked `language: en`, the rule of `primaryVisualization`).
  const ENGLISH_FIGURE = UNIT_FIXTURE_FIGURE.replace('black', 'navy')
  const ENGLISH_FIGURE_URL = UNIT_FIXTURE_FIGURE_URL.replace('.svg', '.en.svg')
  const twoFigures = structuredClone(converted)
  Object.assign(((twoFigures.landscape as { goals: Array<Record<string, unknown>> }).goals.find(({ id }) => id === 'a-1')!
    .resourceLinks as Array<Record<string, unknown>>).find(({ type }) => type === 'goal-visualization')!, { urlEn: ENGLISH_FIGURE_URL })
  const englishQa = { ...qaRecord('a-1', ENGLISH_FIGURE_URL, `curricula/fixture/static${ENGLISH_FIGURE_URL}`, sha256(ENGLISH_FIGURE)),
    language: 'en' }
  const withQa = (copy: GoalBookUnitChaptersBuildInput, records: unknown[]) => ({ ...copy, goalVisualizationQa: { records },
    goalVisualizationAssetDigests: { ...copy.goalVisualizationAssetDigests, [ENGLISH_FIGURE_URL]: sha256(ENGLISH_FIGURE) } })
  const germanQa = (twoFigures.goalVisualizationQa as { records: unknown[] }).records[0]
  const bothFigures = withQa(twoFigures, [germanQa, englishQa])
  const [enFigure, deFigure] = [english(bothFigures).pages[0].visualization, german(bothFigures).pages[0].visualization]
  assert.deepEqual([enFigure?.url, enFigure?.originalDigest, enFigure?.altText], [ENGLISH_FIGURE_URL, sha256(ENGLISH_FIGURE), 'A line.'])
  assert.deepEqual([deFigure?.url, deFigure?.originalDigest, deFigure?.altText], [UNIT_FIXTURE_FIGURE_URL, sha256(UNIT_FIXTURE_FIGURE), 'Eine Linie.'],
    'each edition binds the figure it prints to that figure\'s QA record and digest')
  assert.deepEqual([english(withQa(twoFigures, [germanQa])).pages[0].visualization?.url,
    english(withQa(twoFigures, [germanQa])).pages[0].visualization?.altText], [UNIT_FIXTURE_FIGURE_URL, 'A line.'],
  'without its own QA record the English figure is not shown: the English book keeps the main figure under English text')
  assert.throws(() => english(withQa(twoFigures, [germanQa, { ...englishQa, imageUrl: UNIT_FIXTURE_FIGURE_URL }])),
    /a-1 English primary visualization URL does not match its QA record/u, 'an English record of another file')
  assert.equal(german(withQa(twoFigures, [germanQa])).pages[0].visualization?.url, UNIT_FIXTURE_FIGURE_URL)
  assert.throws(() => english(withQa(twoFigures, [germanQa, englishQa, englishQa])), /duplicate record for a-1/u,
    'one record per goal and edition')
  // The approval of each figure binds the bytes it saw: a changed English file loses its approval, the German one keeps it.
  const approvedBoth = { ...withQa(twoFigures, [{ ...germanQa as object, humanApproved: 'yes' }, { ...englishQa, humanApproved: 'yes' }]),
    config: { ...twoFigures.config, publicationMode: 'public' as const } }
  assert.equal(english(approvedBoth).pages[0].visualization?.url, ENGLISH_FIGURE_URL)
  const changedEnglishFile = { ...approvedBoth, goalVisualizationAssetDigests: { ...approvedBoth.goalVisualizationAssetDigests,
    [ENGLISH_FIGURE_URL]: sha256('changed English bytes') } }
  assert.equal(english(changedEnglishFile).pages[0].visualization?.url, UNIT_FIXTURE_FIGURE_URL,
    'a public English book does not show an English figure whose bytes changed; it keeps the approved main figure')
  assert.equal(german(changedEnglishFile).pages[0].visualization?.url, UNIT_FIXTURE_FIGURE_URL)

  // An English alternative text survives where the German link has none.
  const englishAltOnly = structuredClone(input)
  const englishAltLink = ((englishAltOnly.landscape as { goals: Array<Record<string, unknown>> }).goals.find(({ id }) => id === 'a-1')!
    .resourceLinks as Array<Record<string, unknown>>).find(({ type }) => type === 'goal-visualization')!
  delete englishAltLink.altText
  englishAltLink.altTextEn = 'A line, in English only.'
  assert.equal(english(englishAltOnly).pages[0].visualization?.altText, 'A line, in English only.')
  assert.equal(german(englishAltOnly).pages[0].visualization?.altText, undefined)

  // A book is German or English: a landscape in another language or no locale is refused.
  for (const locale of ['fr-FR', 'enigma']) {
    const foreign = structuredClone(input)
    ;(foreign.landscape as Record<string, unknown>).locale = locale
    assert.throws(() => buildGoalBookUnitChaptersModel(foreign), /neither German nor English/u, `locale ${locale} is refused`)
  }
}

/**
 * The shipped linear algebra course builds as the first unit-chapters book: German by default, the
 * language of its locale, and English from the `*En` fields.
 */
const testShippedCourse = async (): Promise<void> => {
  const landscape = JSON.parse(await readFile(resolve(REPOSITORY_ROOT, COURSE_PATH), 'utf8'))
  assert.equal(landscape.locale, 'de-DE', 'the course is German-first')
  const { qa, assetDigests } = await reviewCandidateCourseQa(landscape, 'curricula/US/MIT_OCW/18.06-aligned')
  const build = (language?: 'en', source: unknown = landscape) => buildGoalBookUnitChaptersModel({
    landscape: source,
    goalVisualizationQa: { records: qa.records.map((record) => ({ ...(record as object), landscapeId: landscape.landscapeId })) },
    goalVisualizationAssetDigests: assetDigests,
    evidenceReviewSources: [],
    comics: COMICS,
    config: {
      edition: 'unit-chapters-v1',
      bookId: language ? 'us-skillpilot-linear-algebra' : 'us-skillpilot-linear-algebra-de',
      title: language ? 'Linear Algebra · aligned with MIT 18.06 (MIT OpenCourseWare)'
        : 'Lineare Algebra · angelehnt an MIT 18.06 (MIT OpenCourseWare)',
      ...(language ? { language } : {}),
      landscapePath: COURSE_PATH,
      goalVisualizationQaPath: 'curricula/US/MIT_OCW/18.06-aligned/goal-visualization-qa.json',
      publicationMode: 'review',
      atlasBaseUrl: 'https://skillpilot.com/lernzielbuch',
      evidenceReviewPaths: [],
    },
  })
  const model = build()
  assert.equal(model.book.locale, 'de-DE', 'without a language the book takes the locale of the course')
  // Since step S2 (1 December 2026) the course declares its units on its clusters: a chapter's ID is its cluster and its
  // label the cluster's title, in both editions. testLinearAlgebraUnitsOnClusters.ts checks both editions against the
  // course's units.
  assert.equal(landscape.programUnits, undefined, 'the course has no programUnits since step S2')
  for (const book of [model, build('en')]) {
    for (const chapter of book.chapters) {
      const cluster = (landscape.goals as Array<{ id: string; title: string; titleEn?: string; learningUnit?: unknown }>)
        .find((goal) => `unit:${goal.id}` === chapter.chapterId)!
      assert(cluster?.learningUnit, `${chapter.chapterId} is a unit declared on its cluster`)
      assert.equal(chapter.unitId, cluster.id)
      assert.equal(chapter.label, book === model ? cluster.title : cluster.titleEn ?? cluster.title, 'a chapter is named by its cluster')
    }
  }
  parseAndValidateGoalBookUnitChaptersModel(JSON.stringify(model))
  assert.equal(parseGoalBookRuntimeModel(JSON.parse(JSON.stringify(model))).pages.length, model.pages.length,
    'the browser reader accepts the course model')
  const goals = landscape.goals as Array<{ id: string; type: string; semanticKind: string }>
  const atomsOf = (kind: string) => goals.filter((goal) => goal.type === 'atomic' && goal.semanticKind === kind).length
  const released = goals.filter((goal) => goal.semanticKind === 'practiceAssessment'
    && (goal as { examData?: { reviewStatus?: string } }).examData?.reviewStatus === 'released').length
  assert.equal(model.pages.length, atomsOf('curricularAtomic') + released, 'understanding goals and released assessments')
  assert.equal(model.excludedTargetGoals.filter(({ reason }) => reason === 'unreleased-assessment').length,
    atomsOf('practiceAssessment') - released)
  assert.equal(model.excludedTargetGoals.filter(({ reason }) => reason === 'chapter-introduction').length, atomsOf('orientation'))
  assert.equal(model.excludedTargetGoals.filter(({ reason }) => reason === 'not-in-edition').length, atomsOf('memory'))
  const units = (courseModelOf(landscape).programUnits as Array<{ id: string; kind: string; parentUnitId?: string }>)
    .filter(({ kind }) => kind === 'learningUnit')
  assert.equal(model.chapters.length, units.length, 'every unit of the course is a chapter')
  assert.deepEqual(model.chapters.filter(({ parentChapterId }) => parentChapterId === null).map(({ unitId }) => unitId),
    units.filter(({ parentUnitId }) => parentUnitId === undefined).map(({ id }) => id), 'U0 and the parts at the root')
  assert.ok(model.pages.some(({ description }) => description.length > 8_000), 'the course carries goal texts beyond 8,000 characters')
  assert.deepEqual(model.chapters.find(({ parentChapterId }) => parentChapterId === null)?.introduction.practiceMaterial
    .map(({ title }) => title), ['MIT 18.06 Lecture 34 · Final course review', 'MIT 18.06 Final exam · Aufgaben 1 bis 9'],
  'the course chapter shows the final review its opening promises')
  const englishModel = build('en')
  assert.equal(englishModel.book.locale, 'en-US', 'the English edition names its own language')
  parseAndValidateGoalBookUnitChaptersModel(JSON.stringify(englishModel))
  assert.deepEqual(englishModel.chapters.find(({ parentChapterId }) => parentChapterId === null)?.introduction.practiceMaterial
    .map(({ title }) => title), ['MIT 18.06 Lecture 34 · Final course review', 'MIT 18.06 Final exam · Problems 1 to 9'],
  'the English course chapter shows the final review in English')
  const courseCluster = (landscape.goals as Array<{ id: string; tags?: string[] }>).find(({ tags }) => tags?.includes('root'))!.id
  assert.deepEqual([model, englishModel].map(({ chapters }) => chapters.find(({ unitId }) => unitId === courseCluster)?.label),
    ['Lineare Algebra', 'Linear Algebra'], 'each edition names the course in its own language')
  assert.equal(JSON.stringify(model).includes('final_answers'), false, 'the final exam solutions stay online')
  // Every idea comic of a goal with a page stands on that page, in the edition's language; other pages have none.
  for (const [book, language] of [[model, 'de'], [englishModel, 'en']] as const) {
    const comicPages = book.pages.filter(({ goalId }) => COMICS.some((comic) => comic.goalId === goalId))
    assert.ok(comicPages.length > 0, `the ${language} edition links idea comics`)
    assert.equal(book.pages.filter(({ comic }) => comic !== null).length, comicPages.length, 'only a goal with a comic links one')
    for (const page of comicPages) {
      const comic = COMICS.find(({ goalId }) => goalId === page.goalId)!.pages[language]
      assert.deepEqual(page.comic, { title: comic.title, url: `https://skillpilot.com${comic.path}`,
        sheetUrl: `https://skillpilot.com${comic.pdfPath}` }, `the comic of ${page.goalId} in the ${language} edition`)
    }
  }
  assert.ok(model.pages.some(({ visualization }) => visualization?.url.endsWith('.svg')), 'the course links SVG figures')
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await testGoalBookUnitChaptersModel()
}
