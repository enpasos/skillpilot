import {
  COMIC_COLLECTION_DEFAULT_LANGUAGE,
  COMIC_COLLECTION_PATHS,
  COMIC_UNITS,
  COMICS,
  type ComicPageLink,
} from '../generated/comicIndex'

// The idea comics are static pages of skillpilot.com, generated from their manifests
// (scripts/generate_comic_pages.py). The app only links to them, with plain anchors: a comic
// address is no route of the application. A package-consumer build has no comics.
const IS_PACKAGE_CONSUMER_BUILD =
  typeof import.meta.env !== 'undefined' && import.meta.env.MODE === 'package-consumer'

const bareGoalId = (goalId: string) => (goalId.includes(':') ? goalId.split(':', 2)[1] : goalId)

export interface ComicUnitLink {
  readonly path: string
  readonly comicCount: number
}

export const comicPageForGoal = (goalId: string | undefined, language: string): ComicPageLink | undefined => {
  if (IS_PACKAGE_CONSUMER_BUILD || !goalId) return undefined
  const entry = COMICS.find((comic) => comic.goalId === bareGoalId(goalId))
  return entry ? entry.pages[language] ?? entry.pages[entry.firstLanguage] : undefined
}

export const comicUnitForGoal = (goalId: string | undefined, language: string): ComicUnitLink | undefined => {
  if (IS_PACKAGE_CONSUMER_BUILD || !goalId) return undefined
  const unit = COMIC_UNITS.find((entry) => entry.unitId === bareGoalId(goalId))
  return unit
    ? { path: unit.paths[language] ?? unit.paths[unit.firstLanguage], comicCount: unit.comicCount }
    : undefined
}

export const comicCoursePathForLandscape = (landscapeId: string | undefined, language: string): string | undefined => {
  if (IS_PACKAGE_CONSUMER_BUILD || !landscapeId) return undefined
  const unit = COMIC_UNITS.find((entry) => entry.landscapeId === landscapeId)
  return unit ? unit.coursePaths[language] ?? unit.coursePaths[unit.firstLanguage] : undefined
}

export const comicCollectionPath = (language: string): string =>
  COMIC_COLLECTION_PATHS[language] ?? COMIC_COLLECTION_PATHS[COMIC_COLLECTION_DEFAULT_LANGUAGE]

export const isFirstPartyComicUrl = (url: string): boolean =>
  url.startsWith('https://skillpilot.com/comics/')
