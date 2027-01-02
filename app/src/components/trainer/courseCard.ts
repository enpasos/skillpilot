import { School } from 'lucide-react'
import type { ClassSession } from '../../trainerTypes'
import type { CourseWish } from '../../utils/courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../../utils/curriculumDisplay'
import { listNames, type LabelLanguage } from '../../utils/filterLabels'
import { getLearningStartCopy } from '../../utils/learningStartCopy'
import { withoutPlace } from '../../utils/subjectName'
import { levelOfCourse, wishOfCourse } from '../../utils/trainerCourse'
import { subjectSign } from '../courseBox/subjectSigns'
import { ownCourseCards, type OwnCourseCard } from '../learningStart/ownCourseCards'

export interface CourseNames { language: LabelLanguage; nameOf: (landscapeId: string) => string }

/** What a course teaches, drawn as everywhere: the subject gives the colour, the sign and the picture. */
export function subjectCard(wish: CourseWish, { language, nameOf }: CourseNames): OwnCourseCard | undefined {
  const names = { language, copy: getLearningStartCopy(language), curriculumName: nameOf, subjectName: nameOf }
  const [card] = ownCourseCards(wish, names), part = wish.curriculumId === CANONICAL_GYMNASIUM_ROOT_ID ? undefined : wish.subjects?.[0]?.id
  return card && part ? { ...card, id: part, name: nameOf(part) || card.name, place: card.name, ...subjectSign(part, nameOf(part) || card.name) } : card
}

/** The box of a course: it carries the name that the teacher gave it. Somebody with an own ID may have several subjects. */
export function courseCard(session: ClassSession, names: CourseNames): OwnCourseCard {
  const wish = wishOfCourse(session), subjects = wish.subjects?.length ? wish.subjects : [undefined]
  const cards = subjects.flatMap(subject => subjectCard({ ...wish, subjects: subject && [subject] }, names) ?? [])
  const card = cards.find(({ id }) => id === session.landscapeId) ?? cards[0]
  if (!card) return { id: session.id, name: session.name, place: '', level: '', levelId: 'school', levelSign: School, sign: School }
  const subjectNames = cards.map(({ name }) => name).filter(Boolean), others = subjectNames.length - 2
  const subject = listNames(others > 1 ? [...subjectNames.slice(0, 2), `${others} ${{ de: 'weitere', en: 'more' }[names.language]}`] : subjectNames, names.language)
  // The subject is named only where the name of the course leaves it open.
  const isNamed = session.name.toLocaleLowerCase().includes(subject.toLocaleLowerCase())
  return { ...card, id: session.id, name: session.name, sign: card.sign || School,
    place: [!isNamed && subject, card.place].filter(Boolean).join(' · '),
    level: cards.every(({ level }) => level === card.level) ? card.level : '' }
}

const SHORT_LEVELS = {
  de: { seki: 'bis Klasse 10', gk: 'GK', lk: 'LK', both: 'GK und LK', all: '', allgk: 'GK', alllk: 'LK' },
  en: { seki: 'up to grade 10', gk: 'basic course', lk: 'advanced course', both: 'basic and advanced course', all: '', allgk: 'basic course', alllk: 'advanced course' },
} as const

/** A name for a new course that no other course has. */
export function suggestedName(wish: CourseWish, { language, nameOf }: CourseNames, taken: readonly string[]): string {
  const level = levelOfCourse(wish), subject = withoutPlace(subjectCard(wish, { language, nameOf })?.name ?? '')
  const name = [subject, level && wish.curriculumId === CANONICAL_GYMNASIUM_ROOT_ID ? SHORT_LEVELS[language][level] : ''].filter(Boolean).join(' ')
  let number = 1
  while (taken.includes(number > 1 ? `${name} ${number}` : name)) number++
  return number > 1 ? `${name} ${number}` : name
}

/** One or two letters for a person. A teacher may write initials only. */
export const initials = (name: string) => {
  const words = name.trim().split(/\s+/u)
  return (words.length > 1 ? `${[...words[0]][0]}${[...words.at(-1)!][0]}` : [...words[0]].slice(0, words[0].length <= 2 ? 2 : 1).join('')).toLocaleUpperCase()
}
