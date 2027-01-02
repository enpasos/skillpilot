import type { UiGoal } from '../goalTypes'
import type { LabelLanguage } from './filterLabels'
import { goalBookDefinitionForLanguage, goalBookRoute } from './goalBookPublicationRegistry'
import { isFlashcardDeckGoal } from './srsTags'

/** Where a goal stands in the published book of its subject. Sections, exams and card decks have no place of their own there. */
export function goalBookPath(goal: UiGoal, language: LabelLanguage): string | undefined {
  const { id, landscapeId, semanticKind, type, nodeKind, examData } = goal
  const isOrdinary = semanticKind === 'curricularAtomic' || (semanticKind === undefined && type === 'atomic' && nodeKind === 'tutor' && !examData && !isFlashcardDeckGoal(goal))
  const book = isOrdinary && landscapeId && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,499}$/u.test(id) ? goalBookDefinitionForLanguage(landscapeId, language) : undefined
  return book && `${goalBookRoute(book.bookId)}#goal-${id}`
}
