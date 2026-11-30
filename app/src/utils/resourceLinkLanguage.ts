/**
 * Resource links in a language, swapped like goal texts (`LandscapeService.localize` in the
 * backend does the same for the Cockpit and the map): in English the authored `titleEn`,
 * `descriptionEn`, `altTextEn` and, for an image, `urlEn` take the place of the main fields where
 * they exist. German, and a link without English fields, stay as authored. The English fields
 * themselves stay on the link.
 */

const englishText = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined

export const isEnglishLanguage = (language: string | undefined): boolean =>
  typeof language === 'string' && language.trim().toLowerCase().startsWith('en')

export function resourceLinkInLanguage<T extends object>(link: T, language: string | undefined): T {
  if (!isEnglishLanguage(language) || link === null || typeof link !== 'object') return link
  const record = link as Record<string, unknown>
  const swapped: Record<string, unknown> = { ...record }
  let changed = false
  for (const field of ['title', 'description', 'altText'] as const) {
    const english = englishText(record[`${field}En`])
    if (english !== undefined) {
      swapped[field] = english
      changed = true
    }
  }
  const englishUrl = englishText(record.urlEn)
  if (englishUrl !== undefined && record.resourceType === 'image') {
    swapped.url = englishUrl
    changed = true
  }
  return changed ? swapped as T : link
}
