import { Binary, Feather, Hourglass, Music, type LucideIcon } from 'lucide-react'
import { courseLook, type CourseLook } from '../../utils/publicLearningMap'
import { COURSE_SIGNS } from './courseSigns'

/** Subjects without a finished course share one colour per field (AGENTS.md, „Public map“). */
type SubjectField = 'arts' | 'informatics' | 'languages' | 'society'

const OTHER_SUBJECTS: Readonly<Record<string, { look: SubjectField; sign?: LucideIcon }>> = import.meta.env?.MODE === 'package-consumer' ? {} : {
  '67bd301b-e11a-582d-94ba-4f4b1a4cefff': { look: 'languages', sign: Feather }, // Deutsch
  '7d51b38c-a149-5407-bddc-d2ce7878b020': { look: 'informatics', sign: Binary }, // Informatik
  '92406d94-e3c1-58ec-b7c6-12122278d25a': { look: 'society', sign: Hourglass }, // Geschichte
  'f620c251-c1e1-41c1-b4e1-b10950b43608': { look: 'arts', sign: Music }, // Musik
  '0900df4c-beeb-5542-86f9-bd479c94746a': { look: 'languages' }, // Tschechisch
  '242ba9bd-7ec7-5ec3-a15e-4f0f2b01aa37': { look: 'languages' }, // Russisch
  '25c6b527-10d6-5d92-9d76-fab23585f29b': { look: 'languages' }, // Italienisch
  '668cf206-941e-51f8-8704-3e8938631235': { look: 'languages' }, // Latein
  '70a2cb55-127b-5c6e-b518-4a1c9f4f77a0': { look: 'languages' }, // Griechisch
  '8fdb83f5-b42a-5b36-ab5d-64edd4b2ab80': { look: 'languages' }, // Chinesisch
  '90eedebf-9ea8-5247-85dd-31c147f907c3': { look: 'languages' }, // Spanisch
  '96a915cc-4fd6-5dc2-8cee-aaf3ab8c2977': { look: 'languages' }, // Französisch
  'c8c84073-46ae-57ec-898a-882d08d7a72f': { look: 'languages' }, // Englisch
  'f145785b-0c44-5246-af66-8a153d202cb9': { look: 'languages' }, // Polnisch
}

/** A long compound breaks where its words meet. */
export const breakableName = (name: string) => name.replace(/\B(?:wissenschaften|gesetz)$/u, '\u00ad$&')

/** Colour and sign of a subject. Without a picture the first letters of its name are the sign, as every foreign language has them. */
export function subjectSign(landscapeId: string | undefined, name: string): { look: CourseLook | SubjectField | undefined; sign: LucideIcon | string } {
  const course = courseLook(landscapeId)
  if (course) return { look: course, sign: COURSE_SIGNS[course] }
  const other = landscapeId === undefined ? undefined : OTHER_SUBJECTS[landscapeId]
  return { look: other?.look, sign: other?.sign ?? name.slice(0, 2) }
}
