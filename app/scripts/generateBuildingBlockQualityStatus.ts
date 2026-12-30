// SPDX-License-Identifier: Apache-2.0
/**
 * Central M9 report for the building blocks of the courses built with units. `--write` updates docs/qa-ci/status/building-block-quality-status.json, `--check` compares it with the
 * current course, its named indispensable performances and its recorded evidence. A block that loses M9 stops nothing;
 * only an outdated report does.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillLandscape } from '../src/landscapeTypes'
import {
  buildingBlockCriteria, buildingBlockRulesVersion, evaluateBuildingBlocks,
  type Deck, type EvidenceRegister, type IndispensablePerformances,
} from './lib/buildingBlockQuality'
import { buildingBlockComics } from './lib/buildingBlockResources'

import { reportingCourses, type UnitCourse } from './lib/unitCourses'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
export const buildingBlockStatusFile = 'docs/qa-ci/status/building-block-quality-status.json'
const unitStatusFile = 'docs/qa-ci/status/learning-unit-quality-status.json'
/** Where a course names the indispensable performances of its closing tasks, and where it records the other criteria. */
export const performancesFile = 'indispensable-performances.json'
export const evidenceDirectory = 'reviews/building-blocks'
const ruleSources = [
  'app/scripts/lib/unitCourses.ts', 'scripts/config/unit-courses.json',
  'app/scripts/generateBuildingBlockQualityStatus.ts', 'app/scripts/lib/buildingBlockQuality.ts', 'app/scripts/lib/buildingBlockResources.ts',
  'app/scripts/lib/courseMap.ts', 'app/scripts/lib/knowledgeContext.ts', 'app/scripts/lib/learningUnitContracts.ts',
  'app/src/utils/catalogLearningUnits.ts', 'app/src/utils/resourceLinkLanguage.ts',
]

const sha = (bytes: Buffer) => 'sha256:' + createHash('sha256').update(bytes).digest('hex')
const readJson = <T>(path: string): T | null => existsSync(join(root, path)) ? JSON.parse(readFileSync(join(root, path), 'utf8')) as T : null

/** A selected course can prepare review evidence before it declares a quality profile. */
export function reviewCourseBuildingBlocks({ directory, catalog, landscapeId }: UnitCourse) {
  const course = readJson<SkillLandscape>(directory + '/' + catalog)
  assert(course, 'Missing course ' + catalog)
  assert.equal(course.landscapeId, landscapeId, 'Unexpected landscape in ' + catalog)
  const decks: Deck[] = readdirSync(join(root, directory, 'json')).filter(name => /_deck\..*\.json$/.test(name)).sort()
    .map(name => ({ file: 'json/' + name, cards: readJson<{ cards: Deck['cards'] }>(directory + '/json/' + name)!.cards }))
  const performances = readJson<IndispensablePerformances>(directory + '/' + performancesFile)
  const register = readJson<EvidenceRegister>(directory + '/' + evidenceDirectory + '/review.json')
  const evidence = new Set<string>()
  const { comics, inputs: comicInputs } = buildingBlockComics(course.landscapeId)
  const result = evaluateBuildingBlocks(course, { performances, register, decks, comics, readEvidence: file => {
    const path = directory + '/' + evidenceDirectory + '/' + file
    if (!existsSync(join(root, path))) return null
    evidence.add(path)
    return readFileSync(join(root, path))
  } })
  const unitStatus = readJson<{ courses: { landscapeId: string; awardedM8: boolean; evidenceSha256: string }[] }>(unitStatusFile)
  const map = unitStatus?.courses.find(row => row.landscapeId === course.landscapeId)
  const awardedM8 = map?.awardedM8 === true
  const inputs = [directory + '/' + catalog, ...decks.map(deck => directory + '/' + deck.file),
    ...[performancesFile, evidenceDirectory + '/review.json'].map(name => directory + '/' + name)
      .filter(path => existsSync(join(root, path))),
    ...evidence, ...comicInputs.keys(), ...ruleSources].sort()
  return {
    // The proof of this course's own M8. The other rows of that report belong to other courses and subjects.
    landscapeId: result.landscapeId, awardedM8, mapEvidenceSha256: map?.evidenceSha256 ?? null,
    awardedM9: awardedM8 && result.blocks > 0 && result.awardedBlocks === result.blocks && result.walk.met,
    blocks: result.blocks, awardedBlocks: result.awardedBlocks, metPerCriterion: result.metPerCriterion,
    courseSha256: result.courseSha256, walk: result.walk, buildingBlocks: result.buildingBlocks,
    inputs: Object.fromEntries(inputs.map(path => [path, sha(comicInputs.get(path) ?? readFileSync(join(root, path)))])),
  }
}

export function generateBuildingBlockQualityStatus() {
  return { schemaVersion: 1, rulesVersion: buildingBlockRulesVersion,
    courses: reportingCourses(root).map(reviewCourseBuildingBlocks) }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  assert(args.length === 1 && ['--check', '--write'].includes(args[0]), 'Expected --write or --check')
  const status = generateBuildingBlockQualityStatus()
  const bytes = JSON.stringify(status, null, 2) + '\n'
  const output = join(root, buildingBlockStatusFile)
  if (args[0] === '--write') writeFileSync(output, bytes)
  else assert.equal(existsSync(output) ? readFileSync(output, 'utf8') : '', bytes,
    'The building-block report differs from the course and its evidence: run npm run report:building-block-quality')
  for (const row of status.courses) {
    console.log(`${row.landscapeId}: M8 ${row.awardedM8 ? 'yes' : 'no'} · ${row.awardedBlocks} of ${row.blocks} building blocks on M9 · `
      + buildingBlockCriteria.map(criterion => `${criterion} ${row.metPerCriterion[criterion]}`).join(' · ')
      + ` · whole walk ${row.walk.met ? 'yes' : 'no'}`)
  }
}
