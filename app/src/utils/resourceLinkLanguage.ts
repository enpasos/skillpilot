/**
 * Resource links in a language, swapped like goal texts (`LandscapeService.localize` in the
 * backend does the same for the Cockpit and the map): in English the authored `titleEn`,
 * `descriptionEn` and `altTextEn` take the place of the main fields where they exist. An image
 * shows its English file (`urlEn`) only when that file carries its own curated `reviewStatusEn`,
 * which then replaces `reviewStatus`; the main file's approval never passes to other bytes.
 * German, and a link without English fields, stay as authored. The English fields stay on the link.
 */

/** Review statuses under which a curated goal image may be shown (the backend's list). */
export const CURATED_IMAGE_STATUSES: ReadonlySet<string> = new Set([
  'pilot', 'accepted', 'approved', 'release_approved', 'released',
])

const englishText = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined

export const isEnglishLanguage = (language: string | undefined): boolean =>
  typeof language === 'string' && language.trim().toLowerCase().startsWith('en')

export const curatedImageStatus = (value: unknown): boolean =>
  typeof value === 'string' && CURATED_IMAGE_STATUSES.has(value.trim().toLowerCase())

/** An image whose English file is authored together with its own curated review status. */
export const englishImageApproved = (link: object): boolean => {
  const record = link as Record<string, unknown>
  return record.resourceType === 'image' && englishText(record.urlEn) !== undefined
    && curatedImageStatus(record.reviewStatusEn)
}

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
  if (englishImageApproved(record)) {
    swapped.url = record.urlEn
    swapped.reviewStatus = record.reviewStatusEn
    changed = true
  }
  return changed ? swapped as T : link
}
