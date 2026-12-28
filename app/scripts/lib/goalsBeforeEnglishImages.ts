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
 * The same in Python: scripts/goals_before_english_images.py.
 */

/** What the image link of a goal said in English before, by goal; null where it said nothing. */
export type FormerEnglishTexts = ReadonlyMap<unknown, Record<string, string | null>>

export const goalImageRegisters = ['biologie', 'chemie', 'mathematik', 'physik', 'wirtschaftswissenschaften']
  .map(subject => `curricula/DE/Gymnasium/quality/goal-image-editions/${subject}.json`)

export function formerEnglishTexts(root: string, readText = (file: string) => readFileSync(file, 'utf8')): FormerEnglishTexts {
  type Register = { images: { goalId: string; formerTexts: Record<string, string | null> }[] }
  return new Map(goalImageRegisters.flatMap(file => (JSON.parse(readText(resolve(root, file))) as Register).images)
    .map(record => [record.goalId, record.formerTexts]))
}

let repository: FormerEnglishTexts | undefined
const ofRepository = () => repository ??= formerEnglishTexts(resolve(dirname(fileURLToPath(import.meta.url)), '../../..'))

/** A goal without an English edition of its image is returned as it is. */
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
