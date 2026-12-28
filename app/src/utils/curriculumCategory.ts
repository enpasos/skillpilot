import type { CurriculumDropdownCategory } from './curriculumDropdownCopy'

/** What the curriculum choice reads to place a curriculum: school, university or other. */
export interface CurriculumCategorySource {
  schoolType?: string
  type?: string
  title?: string
}

/** The rule of the curriculum choice on the start page. */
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
