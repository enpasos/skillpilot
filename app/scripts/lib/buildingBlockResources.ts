// SPDX-License-Identifier: Apache-2.0
/** Resource texts shared by the Linear Algebra reading packets and the central M9 report. */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ResourceLink } from '../../src/landscapeTypes'
import { resourceLinkInLanguage } from '../../src/utils/resourceLinkLanguage'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const comicSets = 'scripts/config/comic-sets.json'
type Language = 'de' | 'en'

interface ComicSide {
  title?: string; summary?: string; coreIdea?: string; stumblingBlock?: string; openQuestion?: string
  openQuestionAnswer?: string; panels?: string[]; altText?: string
}
interface Handout { goalId: string; de?: ComicSide; en?: ComicSide }
export type BlockComics = ReadonlyMap<string, Handout>

/** Missing files may come from the index only when omitted by sparse checkout. A deletion stays a deletion. */
export function buildingBlockComics(landscapeId: string) {
  const comics = new Map<string, Handout>()
  const notes: string[] = []
  const inputs = new Map<string, Buffer>()
  const read = (path: string) => {
    assert(!path.startsWith('/') && !path.includes('\\') && !path.split('/').includes('..'), `Invalid comic path ${path}`)
    if (existsSync(join(root, path))) return readFileSync(join(root, path))
    const listed = execFileSync('git', ['-C', root, '--literal-pathspecs', 'ls-files', '-t', '-z', '--', path], { encoding: 'utf8' })
    assert.equal(listed, `S ${path}\0`, `Missing comic input ${path}`)
    notes.push(`${path} read from the index (not in this checkout)`)
    return execFileSync('git', ['-C', root, 'show', `:${path}`], { maxBuffer: 64 << 20 })
  }
  // The list names the comics of all subjects. Only the manifests of this course are its inputs.
  for (const path of (JSON.parse(read(comicSets).toString('utf8')) as { manifests: string[] }).manifests) {
    const bytes = read(path)
    const data = JSON.parse(bytes.toString('utf8')) as { landscapeId: string; handouts: Handout[] }
    if (data.landscapeId !== landscapeId) continue
    inputs.set(path, bytes)
    for (const handout of data.handouts) {
      assert(handout.goalId && !comics.has(handout.goalId), `Missing or duplicate comic goal in ${path}: ${handout.goalId}`)
      comics.set(handout.goalId, handout)
    }
  }
  return { comics, notes, inputs }
}

/** Keep only the fields read in the packet, with the same language fallback. */
export function comicText(handout: Handout | undefined, language: Language) {
  const side = handout?.[language] ?? handout?.de
  if (!side) return null
  return {
    title: side.title ?? '', summary: side.summary ?? '', altText: side.altText ?? '', panels: side.panels ?? [],
    coreIdea: side.coreIdea ?? '', stumblingBlock: side.stumblingBlock ?? '',
    openQuestion: side.openQuestion ?? '', openQuestionAnswer: side.openQuestionAnswer ?? '',
  }
}

/** A comic as a reader of the block gets it. */
export function comicLines(handout: Handout | undefined, language: Language) {
  const comic = comicText(handout, language)
  if (!comic) return []
  const lines = ['', `Idea comic “${comic.title}” (four panels, shown with its page):`]
  if (comic.summary) lines.push(`- In one sentence: ${comic.summary}`)
  if (comic.altText) lines.push(`- Alternative text: ${comic.altText}`)
  for (const panel of comic.panels) lines.push(`- ${panel}`)
  if (comic.coreIdea) lines.push(`- Core idea: ${comic.coreIdea}`)
  if (comic.stumblingBlock) lines.push(`- Stumbling block: ${comic.stumblingBlock}`)
  if (comic.openQuestion) lines.push(`- Pilot's question: ${comic.openQuestion}`)
  if (comic.openQuestionAnswer) lines.push(`- Its answer on the page: ${comic.openQuestionAnswer}`)
  return lines
}

export function linkText(link: ResourceLink, language: Language) {
  const { title, description, altText, url } = resourceLinkInLanguage(link, language)
  return { title: title ?? '', description: description ?? '', altText: altText ?? '', url: url ?? '' }
}

/** Bind the actual target and section as well as both editions of the learner-facing link text. */
export const blockLinks = (links: ResourceLink[] = []) => links.map(link => ({
  type: link.type, resourceType: link.resourceType ?? '', sections: link.sections ?? [],
  de: linkText(link, 'de'), en: linkText(link, 'en'),
}))
