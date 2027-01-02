// SPDX-License-Identifier: Apache-2.0
/**
 * Where a goal stands in the official curricula. The reviewed mappings of every federal state name the document and the
 * passage that ask for a goal. A goal without a passage of its own stands where its nearest topic stands.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { landIndex, LANDS } from '../../src/utils/goalBook'
import type { GoalIndex } from './readCourse'

type Document = { key?: string; title?: string; url?: string; official?: boolean }
type Row = { id: string; passageId?: string; sourceDocumentKey?: string; sourceRef?: string; topicCode?: string; sourcePage?: number; page?: number; tags?: string[] }
type Extraction = { jurisdiction?: string; sourceDocument?: Document; sourceDocuments?: Document[]; sourceGoals: Row[]; passages?: Row[] }
type Mapping = { targetLandscapeId?: string; sourceExtractionPath?: string; decisions?: { decision: string; sourceGoalId: string; canonicalGoalIds?: string[] }[] }
type Found = { /** The subject whose curriculum this is. */ subject: string; land: number; name: string; url: string; place: string }
export type CurriculumPassage = Omit<Found, 'subject'> & { /** The goal itself is mapped, not only its topic. */ direct: boolean }
/** The passages of a goal in the curricula of these federal states, those of the book's own subject first. */
export type PassagesOf = (goalId: string, jurisdictions: readonly string[], landscapeId: string) => CurriculumPassage[]

/** A goal that only its whole topic maps has dozens of passages in one state. The first ones show the place. */
const PASSAGES_PER_LAND = 4
const MAPPINGS = 'curricula/DE/Gymnasium/mapping', CONFIGS = 'app/scripts/config/goal-books'

/** Words that the mappings write without umlauts. A reader sees them spelled properly. */
const SPELLING: Record<string, string> = {
  fuer: 'für', Thueringen: 'Thüringen', Thueringer: 'Thüringer', Wuerttemberg: 'Württemberg', Maerz: 'März', Faecher: 'Fächer', ueberarbeitete: 'überarbeitete',
  gueltig: 'gültig', Gueltigkeit: 'Gültigkeit', Schuljahrgaenge: 'Schuljahrgänge', Groessen: 'Größen', Einfuehrungsphase: 'Einführungsphase', Lehrplaene: 'Lehrpläne',
  erhoehtes: 'erhöhtes', Einschraenkung: 'Einschränkung', europaeischen: 'europäischen', oekonomische: 'ökonomische', Zusammenhaenge: 'Zusammenhänge', Maerkte: 'Märkte',
  Leistungsstoerungsrecht: 'Leistungsstörungsrecht', Anspruechen: 'Ansprüchen', Faerbeverfahren: 'Färbeverfahren',
}
const spelled = (text: string) => text.replace(/\p{L}+/gu, word => SPELLING[word] ?? word)
/** A mapping names the document before the passage, sometimes in other words or as a code. The book names it once. */
function placeIn(title: string, sourceRef: string): { name: string; place: string } {
  const ref = sourceRef.trim().replace(/\.$/u, ''), comma = ref.indexOf(', ')
  const place = ref.startsWith(title) ? ref.slice(title.length) : /^[A-Z]{2}-[A-Z]/u.test(ref) ? ref.replace(/^\S+/u, '') : comma < 0 ? '' : ref.slice(comma)
  return { name: spelled(title.includes('actual original') ? ref.split(', ')[0] : title), place: spelled(place.replace(/^[\s,:;]+/u, '')) }
}

/** The one document that a row means. Contradictory or ambiguous names mean none. */
function documentOf(extraction: Extraction, goal: Row, passage: Row | undefined): Document | undefined {
  const documents = extraction.sourceDocuments?.length ? extraction.sourceDocuments : extraction.sourceDocument ? [extraction.sourceDocument] : []
  const tag = goal.tags?.filter(one => one.startsWith('sourceDocument:')).map(one => one.slice('sourceDocument:'.length)) ?? []
  const keys = [...new Set([goal.sourceDocumentKey, ...tag, passage?.sourceDocumentKey].filter(Boolean))]
  const matches = keys.length > 1 ? [] : keys.length ? documents.filter(({ key }) => key === keys[0]) : documents
  return matches.length === 1 && matches[0].official && matches[0].title?.trim() && /^https:\/\/[^\s@]+$/u.test(matches[0].url ?? '') ? matches[0] : undefined
}

/** @param root where the mappings and the official curricula lie */
export function readPassages(root: string, goals: GoalIndex): PassagesOf {
  const json = <T>(path: string): T => JSON.parse(readFileSync(join(root, path), 'utf8')) as T, landscapes = new Map([...goals.values()].map(({ landscapeId, path }) => [landscapeId, path]))
  // Some subjects name the mappings that count today, because earlier reviews stay beside them. The others count every one.
  const counting = new Map(readdirSync(join(root, CONFIGS)).filter(name => name.endsWith('.inputs.json')).map(name => {
    const { landscapePath, mappingPaths } = json<{ landscapePath: string; mappingPaths: string[] }>(`${CONFIGS}/${name}`)
    return [landscapePath, new Set(mappingPaths)]
  }))
  const extractions = new Map<string, Extraction>(), found = new Map<string, Found[]>()
  for (const name of readdirSync(join(root, MAPPINGS), { recursive: true, encoding: 'utf8' }).filter(one => one.endsWith('.review.json')).sort()) {
    const path = `${MAPPINGS}/${name}`, { targetLandscapeId, sourceExtractionPath, decisions = [] } = json<Mapping>(path), landscape = landscapes.get(targetLandscapeId ?? '')
    if (!landscape || !sourceExtractionPath || counting.get(landscape)?.has(path) === false) continue
    if (!extractions.has(sourceExtractionPath)) extractions.set(sourceExtractionPath, json(sourceExtractionPath))
    const extraction = extractions.get(sourceExtractionPath)!, land = landIndex(extraction.jurisdiction ?? '')
    if (land < 0) continue
    const rows = new Map(extraction.sourceGoals.map(row => [row.id, row])), passages = new Map(extraction.passages?.map(row => [row.id, row]))
    for (const { decision, sourceGoalId, canonicalGoalIds = [] } of decisions) {
      if (decision !== 'mapped') continue
      const row = rows.get(sourceGoalId)
      if (!row) throw new Error(`${path} names the unknown source goal ${sourceGoalId}`)
      const passage = passages.get(row.passageId ?? ''), document = documentOf(extraction, row, passage), page = row.sourcePage ?? passage?.page
      const ref = row.sourceRef?.trim() || passage?.sourceRef?.trim() || [row.topicCode || passage?.topicCode, page ? `S. ${page}` : ''].filter(Boolean).join(', ')
      if (document && ref) for (const id of canonicalGoalIds) found.set(id, [...found.get(id) ?? [], { subject: targetLandscapeId!, land, url: document.url!, ...placeIn(document.title!.trim(), ref) }])
    }
  }

  const parents = new Map<string, string[]>()
  for (const [id, { landscapeId, goal }] of goals) for (const child of goal.contains ?? []) {
    const own = (typeof child === 'string' ? child : child.goalId ?? child.id ?? '').split(':').at(-1)!
    if (goals.get(own)?.landscapeId === landscapeId) parents.set(own, [...parents.get(own) ?? [], id])
  }
  return (goalId, jurisdictions, landscapeId) => {
    const wanted = new Set(jurisdictions.map(landIndex)), passages = new Map<number, CurriculumPassage[]>()
    // From the goal up to its topics, until every state has a passage. A goal may say that its topics do not speak for it.
    for (let level = [goalId], seen = new Set(level), direct = true; level.length && passages.size < wanted.size; direct = false) {
      const here = level.flatMap(id => found.get(id) ?? []).sort((a, b) => Number(b.subject === landscapeId) - Number(a.subject === landscapeId))
      for (const land of wanted) {
        const own = here.filter(one => one.land === land)
        if (own.length && !passages.has(land)) passages.set(land, [...new Map(own.map(({ name, url, place }) => [`${name}, ${place}`, { land, name, url, place, direct }])).values()].slice(0, PASSAGES_PER_LAND))
      }
      level = [...new Set(level.filter(id => goals.get(id)?.goal.extendedData?.applicabilityMappingInheritance !== 'boundary').flatMap(id => parents.get(id) ?? []))].filter(id => !seen.has(id))
      level.forEach(id => seen.add(id))
    }
    return LANDS.flatMap((_, land) => passages.get(land) ?? [])
  }
}
