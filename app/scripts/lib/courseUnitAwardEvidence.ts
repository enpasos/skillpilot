// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, realpathSync, statSync } from 'node:fs'
import { isAbsolute, join, relative, sep } from 'node:path'

type Reference = { file: string }
type Readings = Record<'readerA' | 'readerB' | 'synthesis' | 'visuals' | 'profiles', Reference>
type Exchange = { records: { sourceFiles: Record<string, string>; archiveSha256: string }[] }
const backend = 'backend/src/main/java/com/skillpilot/backend/'
const plugin = 'ai/openai plugin/skillpilot-coach'
const generated = plugin + '/submission/generated'

// The native M7 checks, M8 assessments, walkthrough and book publication use these implementations.
// Course summaries and the award itself are outputs. Neither participates in this list.
const validationSources = [
  'app/scripts/reportLinearAlgebraUnderstanding.ts', 'app/scripts/reportM8PilotInventory.ts',
  'app/scripts/lib/m8LinearAlgebraUnitReviews.ts', 'app/scripts/lib/m8PilotControls.ts',
  'app/scripts/lib/unitLearningMaterialCatalog.ts', backend + 'service/UnitLearningMaterialService.java',
  backend + 'service/BlockAssessment.java', backend + 'service/CompositionViewService.java', backend + 'service/srs/SrsDeck.java',
  backend + 'service/LearnerLearningPlanService.java', backend + 'service/PreparationPlacement.java',
  'app/scripts/lib/linearAlgebraUnitContext.ts', 'app/scripts/currentCurriculumCatalog.ts',
  'app/src/utils/catalogLearningUnits.ts', 'app/scripts/generateCurriculumQualityStatus.ts',
  'app/scripts/lib/semanticAtomicityRecordValidation.ts', 'app/scripts/reportDeepUnderstandingRollout.ts',
  'app/scripts/positiveGoalEvidenceProfileModel.ts', 'app/scripts/goalBookEvidenceReviewLoader.ts',
  'app/scripts/goalBookModel.ts', 'app/src/utils/goalBookChapterProjection.ts',
  'app/scripts/goalEvidenceProfileModel.ts', 'app/scripts/prerequisiteReductionProof.ts',
  'app/scripts/goalBookBuildCache.ts', 'app/package-lock.json',
  'app/src/components/MathText.tsx', 'app/src/utils/mathSegments.ts', 'app/src/utils/goalBookLinks.ts',
  'app/src/utils/goalBookPlainText.ts', 'app/src/utils/resourceLinkLanguage.ts', 'app/src/utils/goalVisualizationQaStatus.ts',
  'contracts/goal-book/v1/goal-book-render-manifest-v3.schema.json',
  'app/scripts/goalBookEditions.ts', 'app/scripts/goalBookOriginalSources.ts', 'app/scripts/goalBookSourceAtlasInputs.ts',
  'app/scripts/goalBookRenderer.ts', 'app/scripts/goalBookUnitRenderer.ts',
  'app/scripts/buildGoalBookPublications.ts', 'app/scripts/checkGoalBookPublication.ts',
  'app/src/utils/goalBookPublicationRegistry.ts',
  'backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1LinearAlgebraWalkthroughIntegrationTest.java',
  'curricula/DE/Gymnasium/quality/goal-evidence/prompts/mathematik-positive-understanding-evidence-profile-criteria-v2.md',
  'scripts/lib/openai_plugin_install_files.mjs', 'scripts/lib/openai_review_recipes.mjs',
  'scripts/lib/reproducible_plugin_archive.mjs', 'scripts/lib/reproducible_plugin_zip.mjs',
]
const readingRoles = ['readerA', 'readerB', 'synthesis', 'visuals', 'profiles'] as const
const sha = (bytes: Buffer) => 'sha256:' + createHash('sha256').update(bytes).digest('hex')

function safe(path: string) {
  assert(typeof path === 'string' && !/[\\:]/.test(path) && [...path].every(char => char.charCodeAt(0) >= 0x20) &&
    path.split('/').every(part => part && part !== '.' && part !== '..' && part !== '.git'),
  'Unsafe award input path: ' + path)
  return path
}

/** The Java material digest covers the pixels of the served figures in both languages.
 * Their native QA records, signed public readings and the exact served catalog are additionally bound here. */
export function courseUnitAwardInputs(repositoryRoot: string, courseDirectory: string): Record<string, string> {
  const root = realpathSync(repositoryRoot)
  const course = safe(isAbsolute(courseDirectory) ? relative(root, courseDirectory).split(sep).join('/') : courseDirectory)
  assert(course.startsWith('curricula/'), 'Expected a repository curriculum directory')
  const understanding = course + '/reviews/understanding'
  const units = course + '/reviews/units'
  const tracked = new Set(execFileSync('git', ['--literal-pathspecs', '-C', root, 'ls-files', '-z', '--',
    course, 'app/scripts', 'app/src/utils', 'app/src/components/MathText.tsx', 'app/package-lock.json',
    'contracts/goal-book', 'backend/src', 'scripts', plugin, 'contracts/drafts/openai/skillpilot-coach', 'ai/openai app/test',
    'curricula/DE/Gymnasium/quality/goal-evidence/prompts', 'curricula/unit-learning-materials.json',
    'curricula/DE/Gymnasium/materials', 'LICENSE'], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }).split('\0'))
  const files = new Map<string, Buffer>()
  function read(path: string) {
    safe(path)
    const previous = files.get(path)
    if (previous) return previous
    const absolute = join(root, path)
    assert(tracked.has(path) && realpathSync(absolute) === absolute && statSync(absolute).isFile(),
      'Award input must be a tracked regular file without symbolic links: ' + path)
    const bytes = readFileSync(absolute)
    assert(bytes.length, 'Empty award input: ' + path)
    files.set(path, bytes)
    return bytes
  }
  function json<T>(path: string): T { return JSON.parse(read(path).toString('utf8')) }
  function local(directory: string, ref: Reference) {
    assert.match(ref.file, /^[a-z0-9][a-z0-9._-]*$/, 'Expected an evidence filename within its registered directory')
    return directory + '/' + ref.file
  }
  function reading(directory: string, ref: Reference) {
    const path = local(directory, ref)
    const bytes = read(path)
    if (directory === understanding && path.endsWith('.md')) {
      // The independent transfer and follow-up readings are cited by the signed unit readings.
      for (const match of bytes.toString('utf8').matchAll(/\b(?:u\d+b?|part-[1-3])-(?:transfer-reading|child-context-reading|teaching|final-reading)\.md\b/g)) {
        read(understanding + '/' + match[0])
      }
    }
  }

  for (const path of validationSources) read(path)
  // The recorded course has no shared exercise. A new matching exercise would
  // invalidate the comparison with the archived coach conversations.
  const exercises = json<{ goalExercises?: string[]; sharedUnitExercises?: { material: string }[] }>(
    'curricula/unit-learning-materials.json')
  for (const exercise of exercises.goalExercises ?? []) read('curricula/' + exercise)
  for (const { material } of exercises.sharedUnitExercises ?? []) read('curricula/' + material)
  read(course + '/curriculum_manifest.json')
  const catalog = course + '/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'
  read(catalog)
  const index = json<{ reviews: (Readings & { atomicity: Reference })[] }>(understanding + '/review-index.json')
  assert(index.reviews.length, 'Missing understanding reviews')
  for (const row of index.reviews) for (const role of [...readingRoles, 'atomicity'] as const) reading(understanding, row[role])

  const runs = json<Record<'manual' | 'autopilot', Reference>>(units + '/runs.json')
  for (const mode of ['manual', 'autopilot'] as const) {
    const trace = json<{ sourceFiles: Record<string, string>; backendSources: Record<string, string> }>(local(units, runs[mode]))
    assert(Object.keys(trace.backendSources).length && Object.keys(trace.sourceFiles).length, 'Missing walkthrough sources')
    for (const name of Object.keys(trace.backendSources)) { assert.match(name, /^(?:connectors|service)\/[\w/]+\.java$/); read(backend + name) }
    for (const name of Object.keys(trace.sourceFiles)) { assert.match(name, /^(?:curriculum_manifest\.json|json\/[\w.-]+\.json)$/); read(course + '/' + name) }
  }
  read(understanding + '/integrated-course-books.md')
  const groups = json<{ groups: { readings: { readerA: Reference; readerB: Reference; followupB?: Reference } }[] }>(units + '/groups.json')
  assert(groups.groups.length, 'Missing structural group evidence')
  for (const { readings } of groups.groups) {
    for (const ref of [readings.readerA, readings.readerB, ...(readings.followupB ? [readings.followupB] : [])]) reading(units, ref)
  }

  const receipt = json<{ archiveSha256: string; sourceBindings: Record<string, string>; files: { sourcePath: string; sourceSha256?: string; sha256: string }[] }>(generated + '/submission-package.json')
  assert.match(receipt.archiveSha256, /^[0-9a-f]{64}$/)
  assert(receipt.files.length, 'Empty Codex package')
  for (const { sourcePath, sourceSha256, sha256 } of receipt.files) {
    assert(sourcePath.startsWith(plugin + '/') || sourcePath === 'LICENSE', 'Unexpected Codex archive source')
    assert.equal(sha(read(sourcePath)), 'sha256:' + (sourceSha256 ?? sha256), 'Changed Codex archive source: ' + sourcePath)
  }
  for (const [field, path] of Object.entries(receipt.sourceBindings)) if (field.endsWith('Path')) {
    assert(path.startsWith(plugin + '/') || path.startsWith('contracts/drafts/openai/skillpilot-coach/'), 'Unexpected Codex submission source')
    read(path)
  }
  const snapshot = receipt.sourceBindings.snapshotManifestPath
  assert(snapshot.endsWith('/snapshot-manifest.json'))
  for (const name of ['plugin.json', 'skills-bundle.json']) read(snapshot.slice(0, -'snapshot-manifest.json'.length) + name)
  for (const name of ['submission-plugin.json', 'portal-draft.json', 'preparation.json', 'acceptance-guide.md', 'trace-template.json']) read(generated + '/' + name)

  const suite = json<{ cases: { execution: { automated: { path: string }[] } }[] }>(receipt.sourceBindings.suitePath)
  for (const testCase of suite.cases) for (const { path } of testCase.execution.automated) {
    assert(/^(?:backend\/src\/test\/java\/[\w/]+\.java|ai\/openai app\/test\/[\w.-]+\.mjs)$/.test(path), 'Unexpected package test mapping')
    read(path)
  }
  // check reconstructs the ZIP offline from its tracked install members and verifies the generated report.
  const packageCheck = execFileSync(process.execPath, [join(root, 'scripts/openai_plugin_submission.mjs'), 'check'],
    { cwd: root, encoding: 'utf8' })
  const verified = /^CHECK openai_plugin_submission PACKAGE archiveSha256=([a-f0-9]{64}) reportSha256=([a-f0-9]{64})$/m.exec(packageCheck)
  assert(verified && verified[1] === receipt.archiveSha256 &&
    'sha256:' + verified[2] === sha(read(generated + '/submission-package.json')), 'Unverified Codex submission archive')

  const cases = json<{ cases: { readings: Readings; feedback: { provider: string; exchange: Reference; review: Reference } }[] }>(units + '/cases.json')
  assert(cases.cases.length, 'Missing unit evidence')
  for (const row of cases.cases) {
    for (const role of readingRoles) reading(understanding, row.readings[role])
    assert.equal(row.feedback.provider, 'openai-codex', 'Unregistered feedback provider')
    read(local(units, row.feedback.review))
    const exchange = json<Exchange>(local(units, row.feedback.exchange))
    assert.equal(exchange.records.length, 2, 'Missing coach modes')
    for (const record of exchange.records) {
      assert.equal(record.archiveSha256, receipt.archiveSha256, 'Observed Codex archive differs from the package receipt')
      for (const path of Object.keys(record.sourceFiles)) {
        assert(path === catalog || /^(?:backend\/src\/(?:main|test)\/java\/[\w/]+\.java|backend\/src\/test\/resources\/openai-codex\/[a-z\d-]+\.json|scripts\/(?:lib\/)?[a-z\d_]+\.mjs)$/.test(path),
          'Unexpected observer source: ' + path)
        read(path)
      }
    }
  }

  read(course + '/reviews/recall/check.py')
  const recall = json<{ decks: { de: Reference; en: Reference }[] }>(course + '/reviews/recall/decisions.json')
  assert(recall.decks.length, 'Missing course deck evidence')
  for (const deck of recall.decks) for (const lang of ['de', 'en'] as const) read(local(course + '/json', deck[lang]))
  const qaPath = course + '/goal-visualization-qa.json'
  const qa = json<{ records: { reviewEvidence: { path: string }[] }[] }>(qaPath)
  for (const record of qa.records) for (const ref of record.reviewEvidence) {
    // Older comments can cite private, transient working directories. Their published QA attestations are in qaPath.
    if (ref.path.startsWith(course + '/reviews/')) {
      assert(/^reviews\/[^/]+\/image-review-[ab]\.json$/.test(ref.path.slice(course.length + 1)))
      read(ref.path)
    }
  }
  for (const suffix of ['', '-de']) {
    const config = json<{ landscapePath: string; goalVisualizationQaPath: string; evidenceReviewPaths: string[] }>(
      'app/scripts/config/goal-books/us-linear-algebra-mit-1806-aligned' + suffix + '.json')
    assert.equal(config.landscapePath, catalog)
    assert.equal(config.goalVisualizationQaPath, qaPath)
    assert.deepEqual([...config.evidenceReviewPaths].sort(), index.reviews.map(row => local(understanding, row.profiles)).sort())
  }
  return Object.fromEntries([...files.keys()].sort().map(path => [path, sha(files.get(path)!)]))
}
