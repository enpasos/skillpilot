import type { ResourceLink } from '../landscapeTypes'

const SOURCE = '/assets/goal-visualizations/', SMALL = '/assets/map-pictures/'

/**
 * The small version of a goal's picture for a box of the learning map. It keeps the path and the name of the picture, so
 * a new picture has a new address. A picture speaks one language: without an English edition the English map shows none.
 */
export function goalMapPicture(links: readonly ResourceLink[] | undefined, language: 'de' | 'en'): string | undefined {
  // The package-consumer edition carries no pictures of the repository.
  if (import.meta.env?.MODE === 'package-consumer') return undefined
  const pictures = links?.filter(({ type, resourceType }) => type === 'goal-visualization' || resourceType === 'goal-visualization')
  const link = pictures?.find(({ role }) => role === 'primary') ?? pictures?.[0]
  const url = language === 'en' ? link?.reviewStatusEn && link.urlEn : link?.url
  // A line drawing (SVG) says too little at this size.
  return url?.startsWith(SOURCE) && !url.endsWith('.svg') ? SMALL + url.slice(SOURCE.length).replace(/\.\w+$/u, '.webp') : undefined
}
