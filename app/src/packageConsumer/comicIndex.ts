import type { ComicIndexEntry, ComicUnitIndexEntry } from '../generated/comicIndex'

// A package-consumer build has no idea comics: they are static pages of skillpilot.com,
// generated from the repository's manifests, and their index names goals of the
// repository's curricula. This empty index stands in for src/generated/comicIndex there
// (vite.config.ts), so every lookup stays without a result.
export const COMIC_COLLECTION_DEFAULT_LANGUAGE = 'en'

export const COMIC_COLLECTION_PATHS: Readonly<Record<string, string>> = Object.freeze({})

export const COMICS: readonly ComicIndexEntry[] = Object.freeze([])

export const COMIC_UNITS: readonly ComicUnitIndexEntry[] = Object.freeze([])
