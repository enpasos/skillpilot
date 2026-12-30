import {
  COMIC_COLLECTION_DEFAULT_LANGUAGE,
  COMIC_COLLECTION_PATHS,
  COMIC_UNITS,
  COMICS,
  type ComicPageLink,
} from '../generated/comicIndex'

// The idea comics are static pages of skillpilot.com, generated from their manifests
// (scripts/generate_comic_pages.py). The app only links to them, with plain anchors: a comic
// address is no route of the application. A package-consumer build has no comics: it gets
// the empty index src/packageConsumer/comicIndex.ts in place of the generated one.

const bareGoalId = (goalId: string) => (goalId.includes(':') ? goalId.split(':', 2)[1] : goalId)

export const comicPageForGoal = (goalId: string | undefined, language: string): ComicPageLink | undefined => {
  if (!goalId) return undefined
  const entry = COMICS.find((comic) => comic.goalId === bareGoalId(goalId))
  return entry ? entry.pages[language] ?? entry.pages[entry.firstLanguage] : undefined
}

export const comicCoursePathForLandscape = (landscapeId: string | undefined, language: string): string | undefined => {
  if (!landscapeId) return undefined
  const unit = COMIC_UNITS.find((entry) => entry.landscapeId === landscapeId)
  return unit ? unit.coursePaths[language] ?? unit.coursePaths[unit.firstLanguage] : undefined
}

export const comicCollectionPath = (language: string): string | undefined =>
  COMIC_COLLECTION_PATHS[language] ?? COMIC_COLLECTION_PATHS[COMIC_COLLECTION_DEFAULT_LANGUAGE]

/** One comic per course, as a picture of what the collection holds. The courses added last stand for the others. */
export const comicSamples = (language: string, count: number): readonly ComicPageLink[] => {
  const firstOfCourse = new Map<string, ComicPageLink>()
  for (const { pages } of COMICS) {
    const page = pages[language], course = page?.path.split('/')[2]
    if (page && course && !firstOfCourse.has(course)) firstOfCourse.set(course, page)
  }
  return [...firstOfCourse.values()].slice(-count)
}

export const isFirstPartyComicUrl = (url: string): boolean =>
  url.startsWith('https://skillpilot.com/comics/')
