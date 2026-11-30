/**
 * The one edition dispatch of the goal-book pipeline: how a registered book's model is loaded, how
 * its original-source supplement is derived and how its PDF is rendered. Shared by the publication
 * build, the original-source build and check, and the standalone render command.
 */
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { GoalBookPublicationDefinition } from '../src/utils/goalBookPublicationRegistry'
import {
  GOAL_BOOK_UNIT_CHAPTERS_EDITION,
  loadGoalBookBuildInputs,
  loadGoalBookUnitChaptersBuildInputs,
  type GoalBookModel,
  type GoalBookUnitChaptersModel,
} from './goalBookModel'
import {
  buildGoalBookOriginalSources,
  emptyGoalBookOriginalSources,
  goalBookOriginalSourceMappingPaths,
  type GoalBookOriginalSourcesIndex,
} from './goalBookOriginalSources'
import { writeGoalBookPdf, type GoalBookPrintDerivativeProfile } from './goalBookRenderer'
import { loadGoalBookUnitVisualizations, writeGoalBookUnitPdf } from './goalBookUnitRenderer'
import type { VerifiedPrerequisiteReductionContext } from './prerequisiteReductionProof'

export type AnyGoalBookModel = GoalBookModel | GoalBookUnitChaptersModel

/** A book of edition unit-chapters-v1 (a course with declared units, model 1.2). */
export const isGoalBookUnitChaptersModel = (model: AnyGoalBookModel): model is GoalBookUnitChaptersModel => (
  model.book.edition === GOAL_BOOK_UNIT_CHAPTERS_EDITION
)

/** Builds a registered book's model with its edition's loader. */
export const loadGoalBookPublicationModel = async (
  definition: Pick<GoalBookPublicationDefinition, 'edition'>,
  configPath: string,
  prerequisiteReductionContext?: VerifiedPrerequisiteReductionContext,
): Promise<AnyGoalBookModel> => (definition.edition === GOAL_BOOK_UNIT_CHAPTERS_EDITION
  ? (await loadGoalBookUnitChaptersBuildInputs(configPath, undefined, prerequisiteReductionContext)).model
  : (await loadGoalBookBuildInputs(configPath, undefined, prerequisiteReductionContext)).model)

/** The original-source supplement: a course has no official source documents, so its supplement is empty. */
export const goalBookPublicationOriginalSources = (
  model: AnyGoalBookModel,
  repositoryRoot: string,
  configPath: string,
): GoalBookOriginalSourcesIndex => (isGoalBookUnitChaptersModel(model)
  ? emptyGoalBookOriginalSources(model)
  : buildGoalBookOriginalSources(model, repositoryRoot, goalBookOriginalSourceMappingPaths(model, repositoryRoot, configPath)))

export interface GoalBookPublicationPdfOptions {
  feedbackBaseUrl: string
  repositoryRoot: string
  /** The public root whose figures the view-based renderer reads. */
  publicRoot: string
  printDerivativeProfile?: GoalBookPrintDerivativeProfile
  chromiumExecutablePath?: string
}

/** Renders a book's PDF with its edition's renderer and returns its render manifest. */
export const renderGoalBookPublicationPdf = async (
  model: AnyGoalBookModel,
  pdfPath: string,
  options: GoalBookPublicationPdfOptions,
) => (isGoalBookUnitChaptersModel(model)
  ? writeGoalBookUnitPdf(model, pdfPath, {
    feedbackBaseUrl: options.feedbackBaseUrl,
    // A course keeps its figures beside its data; its QA ledger names each file.
    visualizations: await loadGoalBookUnitVisualizations(model, JSON.parse(await readFile(
      resolve(options.repositoryRoot, model.source.goalVisualizationQaPath), 'utf8')), options.repositoryRoot),
    ...(options.chromiumExecutablePath ? { chromiumExecutablePath: options.chromiumExecutablePath } : {}),
  })
  : writeGoalBookPdf(model, pdfPath, {
    feedbackBaseUrl: options.feedbackBaseUrl,
    publicRoot: options.publicRoot,
    ...(options.printDerivativeProfile ? { printDerivativeProfile: options.printDerivativeProfile } : {}),
    ...(options.chromiumExecutablePath ? { chromiumExecutablePath: options.chromiumExecutablePath } : {}),
  }))
