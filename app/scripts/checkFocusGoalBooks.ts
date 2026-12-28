// SPDX-License-Identifier: Apache-2.0
import { courseBookConfig, reportingCourses } from './lib/unitCourses'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseGoalBookRuntimeModel } from '../src/utils/goalBookRuntime'
import {
  loadGoalBookBuildInputs, loadGoalBookUnitChaptersBuildInputs,
  parseAndValidateGoalBookModel, parseAndValidateGoalBookUnitChaptersModel,
  type GoalBookConfigFile,
} from './goalBookModel'
import { loadVerifiedPrerequisiteReductionContext, type VerifiedPrerequisiteReductionContext } from './prerequisiteReductionProof'
import { renderGoalBookHtml } from './goalBookRenderer'
import { loadGoalBookUnitVisualizations, renderGoalBookUnitHtml } from './goalBookUnitRenderer'

const root = fileURLToPath(new URL('../..', import.meta.url))
const configs = 'app/scripts/config/goal-books'
const feedbackBaseUrl = 'https://skillpilot.com/lernziel-feedback'
const json = async (path: string) => JSON.parse(await readFile(join(root, path), 'utf8'))

async function checkHessianViews(subject: string, atlas: string, scratch: string, proof: VerifiedPrerequisiteReductionContext) {
  const config: GoalBookConfigFile = await json(`${configs}/de-gym-${atlas}-national-atlas.json`)
  const viewDirectory = `curricula/DE/Gymnasium/composition-views/${subject}`
  const views = (await readdir(join(root, viewDirectory))).filter(name => /^de-he-.*\.view\.json$/u.test(name)).sort()
  assert.ok(views.length > 0, `No Hessian views for ${subject}`)
  let pages = 0
  for (const view of views) {
    // Use the published subject's inputs and one real Hessian view in the single-view book builder.
    // The single-view builder takes one view path instead of the subject's view manifest.
    const singleView = Object.fromEntries(Object.entries(config).filter(([key]) => key !== 'compositionViewManifestPath'))
    const configPath = join(scratch, `${subject}-${view}`)
    await writeFile(configPath, JSON.stringify({ ...singleView, compositionViewPath: `${viewDirectory}/${view}` }))
    const { model } = await loadGoalBookBuildInputs(configPath, root, proof)
    const serialized = JSON.stringify(model)
    parseAndValidateGoalBookModel(serialized)
    assert.equal(parseGoalBookRuntimeModel(JSON.parse(serialized)).pages.length, model.pages.length)
    assert.ok(renderGoalBookHtml(model, { feedbackBaseUrl }).includes(model.pages[0].anchor))
    pages += model.pages.length
  }
  console.log(`${subject}: ${views.length} Hessian views and ${pages} rendered goal pages.`)
}

const temporaryParent = join(root, 'tmp')
await mkdir(temporaryParent, { recursive: true })
const scratch = await mkdtemp(join(temporaryParent, 'ci-focus-books-'))
try {
  const proof = await loadVerifiedPrerequisiteReductionContext({ repositoryRoot: root })
  await checkHessianViews('mathematik', 'math', scratch, proof)
  await checkHessianViews('physik', 'physics', scratch, proof)
  for (const course of reportingCourses(root)) {
    const { config, model } = await loadGoalBookUnitChaptersBuildInputs(courseBookConfig(course, 'en'), root)
    const serialized = JSON.stringify(model)
    parseAndValidateGoalBookUnitChaptersModel(serialized)
    assert.equal(parseGoalBookRuntimeModel(JSON.parse(serialized)).pages.length, model.pages.length)
    const visualizations = await loadGoalBookUnitVisualizations(model, await json(config.goalVisualizationQaPath), root)
    const html = renderGoalBookUnitHtml(model, { feedbackBaseUrl, visualizations })
    assert.ok(html.includes(model.pages[0].anchor))
    console.log(`${course.title}: ${model.pages.length} rendered goal pages and ${visualizations.size} distinct figures.`)
  }
} finally {
  await rm(scratch, { recursive: true, force: true })
}
