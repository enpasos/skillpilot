// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * The goals as they were before their images got an English edition (Product Owner, 28 December 2026).
 *
 * The English edition of a goal image is its English file and the English texts of its link. It has a reading of its own
 * and is bound in the register of its subject (scripts/goal_image_editions.mjs), which also keeps what the link said
 * before. Evidence that binds a whole goal or a whole catalog reads it without that edition. So it stays as it was
 * recorded when an image gets its English edition, and everything else of the goal is still bound.
 *
 * The register also keeps the review status that 79 approved German images carried until 29 December 2026. The coach shows
 * no image with such a status ("candidate", "draft"), so they became "pilot". Nothing that was read has changed with it.
 * The same in Python: scripts/goals_before_english_images.py.
 */

/** What the image link of a goal said before, by goal: its English texts, null where it said nothing, and an earlier review status. */
export type FormerEnglishTexts = ReadonlyMap<unknown, Record<string, string | null>>

export const goalImageRegisters = ['biologie', 'chemie', 'mathematik', 'physik', 'politik-und-wirtschaft', 'wirtschaftswissenschaften']
  .map(subject => `curricula/DE/Gymnasium/quality/goal-image-editions/${subject}.json`)

export function formerEnglishTexts(root: string, readText = (file: string) => readFileSync(file, 'utf8')): FormerEnglishTexts {
  type Register = { formerStatuses?: Record<string, string>; images: { goalId: string; formerTexts: Record<string, string | null> }[] }
  const former = new Map<unknown, Record<string, string | null>>()
  for (const file of goalImageRegisters) {
    const { images, formerStatuses = {} } = JSON.parse(readText(resolve(root, file))) as Register
    for (const { goalId, formerTexts } of images) former.set(goalId, formerTexts)
    for (const [goalId, reviewStatus] of Object.entries(formerStatuses)) former.set(goalId, { ...former.get(goalId), reviewStatus })
  }
  return former
}

let repository: FormerEnglishTexts | undefined
const ofRepository = () => repository ??= formerEnglishTexts(resolve(dirname(fileURLToPath(import.meta.url)), '../../..'))

/** A goal the registers do not name is returned as it is. */
export function goalBeforeEnglishImage<T extends { id?: unknown; resourceLinks?: unknown }>(goal: T, former = ofRepository()): T {
  const texts = former.get(goal.id)
  if (!texts || !Array.isArray(goal.resourceLinks)) return goal
  return { ...goal, resourceLinks: goal.resourceLinks.map((link: Record<string, unknown>) => {
    if (link.type !== 'goal-visualization') return link
    const image = { ...link }
    delete image.urlEn
    delete image.reviewStatusEn
    for (const [field, text] of Object.entries(texts)) {
      if (text === null) delete image[field]
      else image[field] = text
    }
    return image
  }) }
}

export function goalsBeforeEnglishImages<T extends { goals?: { id?: unknown; resourceLinks?: unknown }[] }>(catalog: T, former = ofRepository()): T {
  return catalog.goals ? { ...catalog, goals: catalog.goals.map(goal => goalBeforeEnglishImage(goal, former)) } : catalog
}
