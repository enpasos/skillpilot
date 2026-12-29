// SPDX-License-Identifier: Apache-2.0
/**
 * Records one piece of M9 evidence in the register of a course built with units
 * (docs/concept/curriculum-quality-and-human-trial.en.md, section 1.6; reviews/building-blocks/review.json).
 *
 *   tsx scripts/recordBuildingBlockEvidence.ts --unit <unitId> --criterion <path|level|chat|acceptance|walk>
 *     --file <name in reviews/building-blocks/> --result <confirmed|not confirmed> --reader <who read or ran it>
 *     --date <YYYY-MM-DD> [--auto-pilot <true|false>] [--course <landscapeId>] [--dry-run]
 *   tsx scripts/recordBuildingBlockEvidence.ts --course <landscapeId> --unit <seki|gk|lk>
 *     --criterion <requirements|readable|whole|paper|walk> [--part <paper or part of the way>] … as above
 *   tsx scripts/recordBuildingBlockEvidence.ts --records <file.json> [--course <landscapeId>] [--dry-run]
 *
 * `--records` takes a list of records another program prepared, such as the confirmed blocks of one chat walk
 * (scripts/claude_course_walk.mjs record): all of them are entered or none. A record may name the `sha256` of its file and the
 * `contentSha256` of its block; one that no longer holds refuses the list.
 * A block of a canonical school course needs `--course` with the subject's landscape ID. A whole school course is recorded
 * under `seki`, `gk` or `lk` (lib/schoolCourseQuality.ts): the comparison of its requirements, the two readings of its map,
 * each complete paper and each part of its way in chat (`walkParts`), which `--part` names.
 * `--auto-pilot` is required for chat runs and the whole walk and refused otherwise. The whole walk is recorded on the
 * course's own unit. The record binds the file's SHA-256 and the digests the central report computes now
 * (generateBuildingBlockQualityStatus): the block's contentSha256, for the path also its priorKnowledgeSha256, for the
 * path and the acceptance also the comicsSha256 of a block with idea comics, for the walk the courseSha256. It replaces
 * a record with the same unit, criterion, part, mode and file; a file already bound to another of them is
 * refused. Records stay sorted, so the register's JSON is stable. Afterwards `npm run report:building-block-quality`
 * writes the report.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillLandscape } from '../src/landscapeTypes'
import { projectCatalogLearningUnits } from '../src/utils/catalogLearningUnits'
import { unitCourse, unitCourses } from './lib/unitCourses'
import { evidenceDirectory, reviewCourseBuildingBlocks } from './generateBuildingBlockQualityStatus'
import { evaluateSchoolCourses, schoolCourses } from './generateSchoolBuildingBlockStatus'
import { wholeCourseReadings, type BuildingBlockResult, type EvidenceRecord, type EvidenceRegister } from './lib/buildingBlockQuality'
import type { WholeCourseResult } from './lib/schoolCourseQuality'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

/** The criteria a register records, in the order of the concept; the whole walk last. */
export const recordedCriteria = ['path', 'level', 'chat', 'acceptance', ...wholeCourseReadings, 'walk'] as const
/** Results a reader can give. Only `confirmed` counts for M9. */
export const evidenceResults = ['confirmed', 'not confirmed'] as const
/** The file names the evaluator reads beside the register. */
export const evidenceFileName = /^[a-z0-9][a-z0-9.-]*\.(?:md|json)$/
const withMode = new Set<string>(['chat', 'walk'])

export interface EvidenceInput {
  unitId: string
  criterion: string
  /** Of a whole school course: the paper, or the part of the way. */
  part?: string
  file: string
  /** The bytes of the recorded file; null when it is missing. */
  bytes: Buffer | null
  result: string
  reader: string
  date: string
  autoPilot?: boolean
}

/** What the recorder binds: the digests of the current course as the report computes them. */
export interface CurrentCourse {
  landscapeId: string
  courseSha256: string
  /** The course's own unit, which carries the whole walk. */
  rootUnitId: string
  buildingBlocks: { unitId: string; contentSha256: string; priorKnowledgeSha256: string; comicsSha256: string | null }[]
  /** The three courses of a school subject with what their records bind. */
  wholeCourses?: Pick<WholeCourseResult, 'course' | 'digests'>[]
}

/** A record another program prepared, with the digests it was made for. */
export type PreparedRecord = Omit<EvidenceInput, 'bytes'> & Partial<Pick<EvidenceRecord, 'sha256' | 'contentSha256'>>

const sha = (bytes: Buffer) => 'sha256:' + createHash('sha256').update(bytes).digest('hex')

/** What a record of a whole school course binds, or an error that names the parts there are. */
function wholeCourseDigest({ course, digests }: Pick<WholeCourseResult, 'course' | 'digests'>, criterion: EvidenceRecord['criterion'], part?: string) {
  const parts = criterion === 'paper' ? digests.papers : criterion === 'walk' ? digests.walk : null
  if (parts) {
    if (!part || !(part in parts)) throw new Error(`${criterion} of ${course} needs --part: ${Object.keys(parts).join(', ') || 'the course has none yet'}`)
    return parts[part]
  }
  if (part !== undefined) throw new Error(`${criterion} takes no --part`)
  if (criterion === 'readable' || criterion === 'whole') return digests.map
  if (criterion !== 'requirements') throw new Error(`${criterion} belongs to a building block, not to the whole course ${course}`)
  if (!digests.requirements) throw new Error(`The course ${course} has no list of requirements yet`)
  return digests.requirements
}

/** A record for the current course, or an error that names what is wrong with the input. */
export function evidenceRecord(course: CurrentCourse, input: EvidenceInput): EvidenceRecord {
  const criterion = input.criterion as EvidenceRecord['criterion']
  if (!(recordedCriteria as readonly string[]).includes(criterion)) {
    throw new Error(`Unknown criterion ${input.criterion}: give one of ${recordedCriteria.join(', ')}`)
  }
  if (!evidenceFileName.test(input.file) || input.file === 'review.json') {
    throw new Error(`Invalid evidence file name ${JSON.stringify(input.file)}: lowercase letters, digits, dots and hyphens, ending in .md or .json, not the register`)
  }
  if (!input.bytes) throw new Error(`Missing evidence file ${input.file} in ${evidenceDirectory}/`)
  if (!(evidenceResults as readonly string[]).includes(input.result)) {
    throw new Error(`Unknown result ${JSON.stringify(input.result)}: give ${evidenceResults.map(entry => JSON.stringify(entry)).join(' or ')}`)
  }
  const reader = input.reader.trim()
  if (!reader) throw new Error('Name the reader')
  const day = /^\d{4}-\d{2}-\d{2}$/.test(input.date) ? new Date(`${input.date}T00:00:00Z`) : null
  if (!day || Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== input.date) {
    throw new Error(`Invalid date ${JSON.stringify(input.date)}: give YYYY-MM-DD`)
  }
  if (withMode.has(criterion) !== (input.autoPilot !== undefined)) {
    throw new Error(withMode.has(criterion) ? `${criterion} needs --auto-pilot true or false` : `${criterion} takes no --auto-pilot`)
  }
  let contentSha256: string
  let priorKnowledgeSha256: string | undefined
  let comicsSha256: string | null = null
  const whole = course.wholeCourses?.find(entry => entry.course === input.unitId)
  if (whole) {
    contentSha256 = wholeCourseDigest(whole, criterion, input.part)
  } else if (input.part !== undefined || (wholeCourseReadings as readonly string[]).includes(criterion) || (criterion === 'walk' && course.wholeCourses)) {
    throw new Error(`${input.part === undefined ? criterion : '--part'} belongs to a whole school course: give --unit seki, gk or lk`)
  } else if (criterion === 'walk') {
    if (input.unitId !== course.rootUnitId) throw new Error(`The whole walk is recorded on the course's own unit ${course.rootUnitId}`)
    contentSha256 = course.courseSha256
  } else {
    const block = course.buildingBlocks.find(entry => entry.unitId === input.unitId)
    if (!block) throw new Error(`${input.unitId} is no building block of ${course.landscapeId}`)
    contentSha256 = block.contentSha256
    if (criterion === 'path') priorKnowledgeSha256 = block.priorKnowledgeSha256
    if (criterion === 'path' || criterion === 'acceptance') comicsSha256 = block.comicsSha256
  }
  // The field order of EvidenceRecord, so that the register reads the same however it was written.
  return {
    unitId: input.unitId, criterion,
    ...(input.part === undefined ? {} : { part: input.part }),
    ...(input.autoPilot === undefined ? {} : { autoPilot: input.autoPilot }),
    file: input.file, sha256: sha(input.bytes), contentSha256,
    ...(priorKnowledgeSha256 ? { priorKnowledgeSha256 } : {}),
    ...(comicsSha256 ? { comicsSha256 } : {}),
    result: input.result, reader, date: input.date,
  }
}

const modeRank = (autoPilot: boolean | undefined) => autoPilot === undefined ? 0 : autoPilot ? 2 : 1
const byCodeUnit = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0
const sameKey = (a: EvidenceRecord, b: EvidenceRecord) => a.unitId === b.unitId && a.criterion === b.criterion && a.part === b.part && a.autoPilot === b.autoPilot

/** The register with the record in place of one with the same unit, criterion, part, mode and file, sorted. */
export function upsertEvidence(register: EvidenceRegister, record: EvidenceRecord): EvidenceRegister {
  const elsewhere = register.records.find(entry => entry.file === record.file && !sameKey(entry, record))
  if (elsewhere) {
    throw new Error(`${record.file} already records ${elsewhere.criterion}${elsewhere.part ? ` ${elsewhere.part}` : ''}${elsewhere.autoPilot === undefined ? '' : elsewhere.autoPilot ? ' with AutoPilot' : ' without AutoPilot'} of ${elsewhere.unitId}`)
  }
  const records = [...register.records.filter(entry => !(sameKey(entry, record) && entry.file === record.file)), record]
    .sort((a, b) => byCodeUnit(a.unitId, b.unitId)
      || recordedCriteria.indexOf(a.criterion) - recordedCriteria.indexOf(b.criterion) || byCodeUnit(a.part ?? '', b.part ?? '')
      || modeRank(a.autoPilot) - modeRank(b.autoPilot) || byCodeUnit(a.file, b.file))
  return { schemaVersion: 1, landscapeId: register.landscapeId, records }
}

/** The records for the current course, or an error that names the first one whose file or block is not the prepared one. */
export function preparedRecords(course: CurrentCourse, prepared: PreparedRecord[], readBytes: (file: string) => Buffer | null): EvidenceRecord[] {
  if (!Array.isArray(prepared) || !prepared.length) throw new Error('The list holds no record')
  return prepared.map(input => {
    const record = evidenceRecord(course, { ...input, bytes: evidenceFileName.test(input.file) ? readBytes(input.file) : null })
    for (const field of ['sha256', 'contentSha256'] as const) {
      if (input[field] !== undefined && input[field] !== record[field]) {
        throw new Error(`${input.file} was made for another ${field === 'sha256' ? 'version of the file' : `content of ${input.unitId}`}`)
      }
    }
    return record
  })
}

function parseArgs(args: string[]) {
  const options: Record<string, string> = {}
  let dryRun = false
  const known = new Set(['--unit', '--criterion', '--file', '--result', '--reader', '--date', '--auto-pilot', '--part', '--course', '--records'])
  for (let index = 0; index < args.length; index++) {
    const flag = args[index]
    if (flag === '--dry-run') { dryRun = true; continue }
    if (!known.has(flag)) throw new Error(`Unknown argument: ${flag}`)
    const value = args[++index]
    if (value === undefined || value.startsWith('--')) throw new Error(`${flag} requires a value`)
    if (flag in options) throw new Error(`${flag} is given twice`)
    options[flag] = value
  }
  const ofOneRecord = ['--unit', '--criterion', '--file', '--result', '--reader', '--date']
  const mixed = options['--records'] && [...ofOneRecord, '--auto-pilot', '--part'].find(flag => options[flag])
  if (mixed) throw new Error(`--records takes no ${mixed}`)
  const missing = !options['--records'] && ofOneRecord.find(flag => !options[flag])
  if (missing) throw new Error(`Give ${missing}`)
  const mode = options['--auto-pilot']
  if (mode !== undefined && mode !== 'true' && mode !== 'false') throw new Error('--auto-pilot must be true or false')
  return { options, dryRun, autoPilot: mode === undefined ? undefined : mode === 'true' }
}

interface CourseTarget {
  directory: string
  rootUnitId: string
  row: Omit<CurrentCourse, 'buildingBlocks' | 'wholeCourses'> & { wholeCourses?: WholeCourseResult[] } & Pick<ReturnType<typeof generateBuildingBlockQualityStatus>['courses'][number], 'walk' | 'awardedBlocks' | 'blocks'>
    & { metPerCriterion: Record<string, number>; buildingBlocks: BuildingBlockResult[] }
}

/** The course a record belongs to. Linear Algebra is the default for existing callers. */
function courseTarget(wanted: string | undefined): CourseTarget {
  const standalone = wanted ? unitCourses.find(course => [course.key, course.landscapeId].includes(wanted)) : unitCourse()
  const schools = wanted && !standalone ? evaluateSchoolCourses() : []
  const school = schools.findIndex(row => row.landscapeId === wanted)
  if (school >= 0) {
    // The walk of a school course belongs to its lower stage, GK or LK and is recorded there, part by part. The evidence
    // of a shared block belongs to the course that owns it.
    const row = { ...schools[school], buildingBlocks: schools[school].buildingBlocks.filter(block => !block.from) }
    return { directory: schoolCourses[school].directory, rootUnitId: '',
      row: { ...row, rootUnitId: '', courseSha256: '', walk: { met: false, findings: [] } } }
  }
  if (!standalone) throw new Error(`Unknown course ${wanted}`)
  const source = standalone
  const row = reviewCourseBuildingBlocks(source)
  const catalog = JSON.parse(readFileSync(join(root, source.directory, source.catalog), 'utf8')) as SkillLandscape
  assert.equal(catalog.landscapeId, row.landscapeId)
  const roots = projectCatalogLearningUnits(catalog as never).units.filter(unit => !unit.parentUnitId)
  const rootUnitId = roots.length === 1 ? roots[0].id : ''
  return { directory: `${source.directory}/${evidenceDirectory}`, rootUnitId, row: { ...row, rootUnitId } }
}

function main() {
  const { options, dryRun, autoPilot } = parseArgs(process.argv.slice(2))
  const wanted = options['--course']
  const target = courseTarget(wanted)
  const { row } = target
  const directory = join(root, target.directory)
  const prepared: PreparedRecord[] = options['--records'] ? JSON.parse(readFileSync(resolve(options['--records']), 'utf8')) : [{
    unitId: options['--unit'], criterion: options['--criterion'], file: options['--file'],
    result: options['--result'], reader: options['--reader'], date: options['--date'], autoPilot, part: options['--part'],
  }]
  const records = preparedRecords({ ...row, rootUnitId: target.rootUnitId }, prepared,
    file => existsSync(join(directory, file)) ? readFileSync(join(directory, file)) : null)
  const registerPath = join(directory, 'review.json')
  const register: EvidenceRegister = existsSync(registerPath)
    ? JSON.parse(readFileSync(registerPath, 'utf8')) : { schemaVersion: 1, landscapeId: row.landscapeId, records: [] }
  if (register.schemaVersion !== 1 || register.landscapeId !== row.landscapeId) throw new Error(`${registerPath} belongs to another course or schema`)
  const next = records.reduce(upsertEvidence, register)
  if (!options['--records']) console.log(JSON.stringify(records[0], null, 2))
  if (dryRun) { console.log('Dry run: the register is unchanged.'); return }
  writeFileSync(registerPath, JSON.stringify(next, null, 2) + '\n')
  // The effect as the report reads it.
  const after = courseTarget(wanted).row
  for (const { unitId, criterion, part } of records) {
    const whole = after.wholeCourses?.find(entry => entry.course === unitId)
    if (whole) {
      const open = [...Object.values(whole.map), ...Object.values(whole.learning)].flat()
      console.log(`${criterion}${part ? ` ${part}` : ''} of ${unitId}: recorded · still open: ${open.map(point => point.code).join(', ') || 'nothing'}`)
      continue
    }
    const result = criterion === 'walk' ? after.walk
      : after.buildingBlocks.find(block => block.unitId === unitId)!.criteria[criterion as keyof BuildingBlockResult['criteria']]
    console.log(`${criterion} of ${unitId}: ${result.met ? 'met' : 'not met'}${result.findings.length ? ' · ' + JSON.stringify(result.findings) : ''}`)
  }
  console.log(`${after.awardedBlocks} of ${after.blocks} building blocks on M9 · `
    + Object.entries(after.metPerCriterion).map(([criterion, count]) => `${criterion} ${count}`).join(' · ')
    + '. Run npm --prefix app run report:building-block-quality to write the report.')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main()
  } catch (error) {
    console.error(`recordBuildingBlockEvidence: ${error instanceof Error ? error.message : String(error)}`)
    process.exitCode = 2
  }
}
