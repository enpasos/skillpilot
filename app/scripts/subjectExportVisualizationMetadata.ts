export const GOAL_VISUALIZATION_LINK_FIELDS = [
  'skillpilotId', 'role', 'title', 'provider', 'description', 'altText',
  'lang', 'license', 'reviewStatus',
] as const

/** An image link may carry its texts in English as well. The index keeps them, so no package loses them. */
export const GOAL_VISUALIZATION_ENGLISH_FIELDS = ['titleEn', 'descriptionEn', 'altTextEn'] as const

export type GoalVisualizationEnglishTexts = Partial<Record<(typeof GOAL_VISUALIZATION_ENGLISH_FIELDS)[number], string>>

export type SubjectExportVisualizationMetadata =
  Record<(typeof GOAL_VISUALIZATION_LINK_FIELDS)[number], string> & GoalVisualizationEnglishTexts

export const parseSubjectExportVisualizationMetadata = (
  link: Readonly<Record<string, unknown>>,
  context: string,
  issues: string[],
): SubjectExportVisualizationMetadata | null => {
  const values: SubjectExportVisualizationMetadata = {
    skillpilotId: '', role: '', title: '', provider: '', description: '',
    altText: '', lang: '', license: '', reviewStatus: '',
  }
  let valid = true
  for (const field of GOAL_VISUALIZATION_LINK_FIELDS) {
    // Canonical image links may omit description. The package's descriptive
    // metadata then repeats their existing alt text without changing the link.
    const value = field === 'description' && link.description === undefined
      ? link.altText
      : link[field]
    if (typeof value !== 'string' || value.trim().length === 0) {
      issues.push(`${context}: missing non-empty ${field}.`)
      valid = false
    } else {
      values[field] = value
    }
  }
  for (const field of GOAL_VISUALIZATION_ENGLISH_FIELDS) {
    const value = link[field]
    if (value === undefined) continue
    if (typeof value !== 'string' || value.trim().length === 0) {
      issues.push(`${context}: ${field} is present but empty.`)
      valid = false
    } else if (/^en(?:-|$)/iu.test(values.lang)) {
      issues.push(`${context}: ${field} stands beside a text that is English already.`)
      valid = false
    } else {
      values[field] = value
    }
  }
  return valid ? values : null
}
