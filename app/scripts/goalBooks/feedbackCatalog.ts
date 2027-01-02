// SPDX-License-Identifier: Apache-2.0
/**
 * Writes what the server knows about the books, so that „Rückmeldung geben“ names exactly the text that a reader saw: the
 * index of all editions and one file with the goals and tasks of each (GoalFeedbackPublicationRegistry.java).
 */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { GOAL_BOOKS, MAX_GOAL_BOOK_DESCRIPTION_LENGTH } from '../../src/utils/goalBookPublicationRegistry'
import { courseName } from '../../src/utils/publicLearningMap'
import { fingerprintGoalForEvidence } from '../goalEvidenceProfileModel'
import { digestOf, pictureIn, save } from './pages'
import { bookBlocks, type Book, type GoalIndex } from './readCourse'

const LOCALES = { de: 'de-DE', en: 'en-US' } as const, KINDS = { de: 'Lernzielbuch', en: 'Learning goal book' } as const

/** @param published the digest of every book and language as it has been written @param pictures the digest of every original picture */
export function writeFeedbackCatalog(books: readonly Book[], goals: GoalIndex, published: ReadonlyMap<string, string>, pictures: ReadonlyMap<string, string>, folder: string): string[] {
  const entries = GOAL_BOOKS.map(({ bookId, landscapeId, edition, language }) => {
    const book = books.find(one => one.landscapeId === landscapeId)
    if (!book) throw new Error(`The book ${bookId} has no course`)
    const pages = bookBlocks(book).flatMap(({ part, section, block }) => {
      const breadcrumbs = [part.title, ...section.path ?? [], ...section.title ? [section.title] : [], ...block.kind === 'opening' ? [] : [block.title]].map(step => step[language])
      const pageOf = (id: string, title: string, description: string, picture?: { url: string; altText: string }) => {
        if (description.length > MAX_GOAL_BOOK_DESCRIPTION_LENGTH) throw new Error(`${bookId}: ${id} is too long for feedback`)
        const goal = goals.get(id)!.goal, shown = { title, description, breadcrumbs, ...picture ? { visualization: { resourceType: 'image', title, ...picture, originalDigest: pictures.get(picture.url)! } } : {} }
        return { goalId: id, ...shown, goalFingerprint: fingerprintGoalForEvidence(goal as never, 'goal-evidence-v1', goal.semanticKind ?? (goal.examData ? 'assessment' : 'curricularAtomic')), pageFingerprint: digestOf([edition, shown]) }
      }
      return [...block.goals.map(goal => pageOf(goal.id, goal.title[language], goal.text[language], goal.picture && { url: pictureIn(goal, language)!, altText: goal.picture.alt[language] })),
        ...block.tasks.map(task => pageOf(task.id, task.title[language], `${task.intro[language]}\n\n${task.text[language]}`))]
    }).map((page, index) => ({ pageNumber: index + 1, ...page }))
    const title = `${KINDS[language]} ${courseName(landscapeId, language)}`, model = { schemaVersion: 1, book: { id: bookId, title, locale: LOCALES[language], edition, landscapeId, pageCount: pages.length }, pages }
    const digest = digestOf(model), text = JSON.stringify({ ...model, digest }), name = `${bookId}.book-model.json`
    writeFileSync(join(folder, name), text)
    return { bookId, title, locale: LOCALES[language], edition, pageCount: pages.length, model: { url: `/lernzielbuch/${name}`, sha256: digestOf(text), modelDigest: digest }, pdf: { renderManifestSha256: published.get(`${book.bookId}.${language}`)! } }
  })
  save(join(folder, 'index.json'), { schemaVersion: 1, books: entries })
  return ['index.json', ...entries.map(({ bookId }) => `${bookId}.book-model.json`)]
}
