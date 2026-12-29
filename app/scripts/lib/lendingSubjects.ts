// SPDX-License-Identifier: Apache-2.0
/** Courses that take whole blocks from another subject, seen from the catalog of the course. */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { SkillLandscape } from '../../src/landscapeTypes'
import type { SharedBlock } from '../subjectExportSharedBlocks'
import type { SchoolCourse } from './schoolBuildingBlocks'

const catalogs = {
  wirtschaft: { landscapeId: '605bdaf6-32d5-56fd-8d92-5a80c2fd2901', name: 'WIRTSCHAFT' },
  'politik-und-wirtschaft': { landscapeId: '51b60137-46e8-5498-973e-ea38bb32f327', name: 'POLITIKWIRTSCHAFT' },
} as const
export type WholeBlockSubject = keyof typeof catalogs

/** The subjects whose Länder take whole blocks and whose course runs through all grades with one route profile. */
export const wholeBlockCourseSubjects: ReadonlyMap<string, WholeBlockSubject> = new Map(
  (Object.keys(catalogs) as WholeBlockSubject[]).map(subject => [catalogs[subject].landscapeId, subject]))

/** The subjects the course of this catalog takes blocks from, each with its catalog and the ids of these blocks. */
function lenders(repositoryRoot: string, landscapeId: string | undefined) {
  const subject = wholeBlockCourseSubjects.get(landscapeId ?? '')
  if (!subject) return []
  const read = <T>(path: string) => JSON.parse(readFileSync(resolve(repositoryRoot, path), 'utf8')) as T
  const courseOf = (name: WholeBlockSubject) => read<SchoolCourse>(`scripts/config/canonical-course-${name}.json`)
  const taken = courseOf(subject).blocks.filter(({ from }) => from)
  return [...new Set(taken.map(({ from }) => from as WholeBlockSubject))].map(name => ({
    landscapeId: catalogs[name].landscapeId,
    goals: read<SkillLandscape>(`curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_${catalogs[name].name}.de.json`).goals,
    blocks: courseOf(name).blocks.filter(({ id }) => taken.some(block => block.from === name && block.id === id)),
  }))
}

/**
 * Every goal of the subjects from which the course of this catalog takes blocks. Their cards, readings and reviews stay
 * with the subject that owns them, so a check over one catalog passes over them. Which of them a view may name is
 * checked with the views (CPV-219).
 */
export const lendingSubjectGoalIds = (repositoryRoot: string, landscapeId: string | undefined): ReadonlySet<string> =>
  new Set(lenders(repositoryRoot, landscapeId).flatMap(({ goals }) => goals.map(({ id }) => id)))

/** What a package of this course says about them: every shared block with its owner, and the card decks of the owners. */
export function lentBlocks(repositoryRoot: string, landscapeId: string | undefined): { blocks: SharedBlock[]; deckIds: ReadonlySet<string> } {
  const owners = lenders(repositoryRoot, landscapeId)
  return {
    blocks: owners.flatMap(({ landscapeId: owner, blocks }) => blocks.map(({ id, goalIds, taskId }) => {
      if (!taskId) throw new Error(`${id}: a shared block has no closing task`)
      return { blockId: id, landscapeId: owner, goalIds, taskId }
    })),
    deckIds: new Set(owners.flatMap(({ goals }) => goals.filter(({ tags }) => tags?.includes('memorization')).map(({ id }) => id))),
  }
}

/**
 * The catalog as its course teaches it: with the goals and closing tasks of the blocks it takes from other subjects.
 * The views of this course say who learns them, so they carry neither the course nor the Länder of their own subject.
 */
export function withLentGoals<T extends Pick<SkillLandscape, 'landscapeId' | 'goals'>>(repositoryRoot: string, landscape: T): T {
  const lent = lenders(repositoryRoot, landscape.landscapeId).flatMap(({ goals, blocks }) => {
    const wanted = new Set(blocks.flatMap(({ goalIds, taskId }) => [...goalIds, ...(taskId ? [taskId] : [])]))
    return goals.filter(({ id }) => wanted.has(id)).map(({ tags, ...goal }) => (
      { ...goal, applicability: undefined, tags: (tags ?? []).filter(tag => tag !== 'GK' && tag !== 'LK') }))
  })
  return lent.length ? { ...landscape, goals: [...landscape.goals, ...lent] } : landscape
}
