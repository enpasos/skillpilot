import { getCurriculumDropdownCopy, type CurriculumDropdownCategory } from './curriculumDropdownCopy'

/** What the curriculum choice and the learning map read to place a curriculum: school, university or other. */
export interface CurriculumCategorySource {
  schoolType?: string
  type?: string
  title?: string
}

/** One rule for the curriculum choice on the start page and the course boxes of „Lernkarte erkunden“. */
export const curriculumCategory = (source: CurriculumCategorySource): CurriculumDropdownCategory => {
  const sType = (source.schoolType || source.type || '').toUpperCase()
  const title = (source.title || '').toUpperCase()

  // Explicit School Types
  const schoolTypes = ['GRUNDSCHULE', 'MITTELSCHULE', 'REALSCHULE', 'GYMNASIUM', 'FOS', 'BOS', 'WIRTSCHAFTSSCHULE', 'BERUFSOBERSCHULE', 'FACHOBERSCHULE', 'GYM', 'GESAMT', 'PROGRAMM']
  if (schoolTypes.some(t => sType.includes(t)) || title.includes('SCHULE') || title.includes('GYMNASIUM') || title.includes('GYMNASIAL')) return 'SCHOOL'

  // Explicit Uni keywords
  if (sType === 'U') return 'UNI'
  if (title.includes('OPENCOURSEWARE') || title.includes('OCW')) return 'UNI'
  if (title.includes('BACHELOR') || title.includes('MASTER')) return 'UNI'
  if (['TUM', 'HEIDELBERG', 'MANNHEIM', 'DARMSTADT', 'UNI', 'HOCHSCHULE'].some(t => sType.includes(t) || title.includes(t))) return 'UNI'

  // CEFR / Languages
  if (sType === 'CEFR' || title.includes('CEFR') || title.includes('LANGUAGE') || title.includes('SPRACHE')) return 'OTHER'

  // Fallback
  return 'OTHER'
}

/** Subject names a catalog states in one language, shown in the other. Unknown names stay as written. */
const SUBJECT_NAMES: readonly (readonly [de: string, en: string])[] = [
  ['Mathematik', 'Mathematics'], ['Physik', 'Physics'], ['Chemie', 'Chemistry'], ['Biologie', 'Biology'],
  ['Informatik', 'Computer Science'], ['Englisch', 'English'], ['Französisch', 'French'], ['Medizin', 'Medicine'],
]

export const subjectName = (subject: string, language: 'de' | 'en'): string => {
  const pair = SUBJECT_NAMES.find(([de, en]) => de === subject || en === subject)
  return pair ? pair[language === 'en' ? 1 : 0] : subject
}

/** „Mathematik · Universität & Hochschule“: where a course belongs, for a visitor who has chosen nothing yet. */
export const courseClassification = (source: CurriculumCategorySource & { subject?: string }, language: 'de' | 'en'): string =>
  [source.subject && subjectName(source.subject, language), getCurriculumDropdownCopy(language).categoryLabels[curriculumCategory(source)]]
    .filter(Boolean).join(' · ')
