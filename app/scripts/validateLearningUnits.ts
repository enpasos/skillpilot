// SPDX-License-Identifier: Apache-2.0
/**
 * Fail-closed check of the learning units authored in the canonical landscapes
 * (rules R1, R3, R4 and structure; see lib/learningUnitContracts.ts) and of the
 * units of the views: since 3 December 2026 every section of a view that holds a
 * regular target is a learning unit, in every view format. The unchanged validator
 * runs per view, per merged pair of course profiles and per stored extension choice,
 * R4 counting the view's targets (lib/viewLearningUnits.ts).
 *
 * For views only level 1 (a target under two units, a malformed declaration) fails;
 * levels 2 and 3 are measured and written to tmp/learning-unit-findings/findings.json
 * (git-ignored, see lib/viewUnitFindingsReport.ts for its shape) with a summary table.
 *
 * Each Gymnasium subject is also read as delivered without a view (configuration
 * `catalog:<subject>`): its catalog clusters are its units by rule (src/utils/catalogUnitsByRule.ts),
 * with the same counts and findings as a view; a subject whose every combination of Land and
 * stage has a view is measured all the same and marked as never reaching that delivery.
 *
 *   tsx scripts/validateLearningUnits.ts [--root <landscape-id> ...]
 *   tsx scripts/validateLearningUnits.ts --offered tmp/learning-units/offered-membership.json
 *   tsx scripts/validateLearningUnits.ts --views <directory of *.view.json>
 *   tsx scripts/validateLearningUnits.ts --report <path of the findings report>
 *
 * Exit code 0: valid, 1: rule findings, 2: unreadable or malformed input.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  UnitGraph, validateLearningUnits, validateOfferedScopes,
  type OfferedMembershipClass, type UnitFinding, type UnitGraphLandscape,
} from './lib/learningUnitContracts'
import { withLentGoals } from './lib/lendingSubjects'
import { readUnitMapMaterials } from './lib/unitLearningMaterialCatalog'
import { checkViewLearningUnits, type SourceCatalogWithoutView } from './lib/viewLearningUnits'
import {
  VIEW_UNIT_FINDINGS_REPORT_PATH, buildViewUnitFindingsReport, catalogScopes, formatCatalogUnitsSummary, formatViewUnitFindingsSummary,
  type ReportedView,
} from './lib/viewUnitFindingsReport'
import type { SkillLandscape } from '../src/landscapeTypes'
import { catalogUnitsApply } from '../src/utils/catalogUnitsByRule'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

// Same canonical catalog discovery as the transitive-minimality auditor.
function canonicalFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name)
    if (entry.isDirectory()) return canonicalFiles(path)
    return entry.isFile() && /\.json$/iu.test(entry.name) && !/_deck/iu.test(entry.name) ? [path] : []
  }).sort()
}

function viewFiles(directory: string): string[] {
  if (!existsSync(directory)) return []
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name)
    if (entry.isDirectory()) return viewFiles(path)
    return entry.isFile() && /\.view\.json$/iu.test(entry.name) ? [path] : []
  }).sort()
}

interface Options { canonical: string; offered?: string; views: string; roots: Set<string>; report: string }
function parseArgs(args: string[]): Options {
  const options: Options = {
    canonical: 'curricula/DE/Gymnasium/canonical', views: 'curricula/DE/Gymnasium/composition-views', roots: new Set(),
    report: VIEW_UNIT_FINDINGS_REPORT_PATH,
  }
  for (let index = 0; index < args.length; index++) {
    const flag = args[index], value = args[index + 1]
    if (!['--canonical', '--offered', '--views', '--root', '--report'].includes(flag)) throw new Error(`Unknown argument: ${flag}`)
    if (!value || value.startsWith('--')) throw new Error(`${flag} requires a value`)
    if (flag === '--root') options.roots.add(value)
    else if (flag === '--canonical') options.canonical = value
    else if (flag === '--views') options.views = value
    else if (flag === '--report') options.report = value
    else options.offered = value
    index++
  }
  return options
}

async function offeredClasses(path: string): Promise<OfferedMembershipClass[]> {
  const { decodeGoalSetBits } = await import('./reportMathPhysicsNativeInventory')
  const inventory = JSON.parse(readFileSync(resolve(root, path), 'utf8')) as {
    goalUniverseIds: string[]
    membershipClasses: Record<string, { landscapeId: string; targetBits: string; seedTargetBits?: string; members: string[] }>
  }
  if (!Array.isArray(inventory.goalUniverseIds) || !inventory.membershipClasses) throw new Error(`${path} is not an offered-membership inventory`)
  const classes = Object.entries(inventory.membershipClasses).map(([id, membership]) => {
    if (typeof membership.seedTargetBits !== 'string') throw new Error(`${path}: class ${id} lacks seedTargetBits; regenerate the inventory`)
    return {
      id, landscapeId: membership.landscapeId, members: membership.members,
      seedTargetGoalIds: new Set(decodeGoalSetBits(inventory.goalUniverseIds, membership.seedTargetBits)),
      targetGoalIds: new Set(decodeGoalSetBits(inventory.goalUniverseIds, membership.targetBits)),
    }
  })
  if (classes.length === 0) throw new Error(`${path} lists no membership class`)
  return classes
}

async function main(): Promise<number> {
  let landscapes: UnitGraphLandscape[], graph: UnitGraph, offered: OfferedMembershipClass[] | undefined
  let views: Record<string, unknown>[], allLandscapes: UnitGraphLandscape[], options: Options
  const subjectByView = new Map<Record<string, unknown>, string>()
  try {
    options = parseArgs(process.argv.slice(2))
    const viewRoot = resolve(root, options.views)
    views = viewFiles(viewRoot).map((path) => {
      const view = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>
      // The subject of a view is its folder under the views root.
      const folder = relative(viewRoot, path).split(sep)
      subjectByView.set(view, folder.length > 1 ? folder[0] : String(view.landscapeId))
      return view
    })
    landscapes = canonicalFiles(resolve(root, options.canonical))
      .map((path) => JSON.parse(readFileSync(path, 'utf8')) as Partial<UnitGraphLandscape>)
      .filter((value): value is UnitGraphLandscape => typeof value.landscapeId === 'string' && Array.isArray(value.goals))
    if (landscapes.length === 0) throw new Error(`No canonical landscape under ${options.canonical}`)
    graph = new UnitGraph(landscapes)
    allLandscapes = landscapes
    if (options.offered) offered = await offeredClasses(options.offered)
    if (options.roots.size) {
      // Retain every catalog in the reference graph; restrict only the units being evaluated.
      landscapes = landscapes.filter(landscape => options.roots.has(landscape.landscapeId))
      for (const id of options.roots) {
        if (!landscapes.some(landscape => landscape.landscapeId === id)) throw new Error(`Unknown root landscape: ${id}`)
      }
      offered = offered?.filter(membership => options.roots.has(membership.landscapeId))
      // The views of the evaluated roots only; their canonical references still resolve in every catalog.
      views = views.filter((view) => options.roots.has(String(view.landscapeId)))
    }
  } catch (error) {
    console.error(`invalid-input: ${error instanceof Error ? error.message : String(error)}`)
    return 2
  }

  const result = validateLearningUnits(landscapes, graph, {
    reviewRecordExists: (path) => existsSync(resolve(root, path)),
  })
  const findings: UnitFinding[] = [...result.findings, ...(offered ? validateOfferedScopes(result.catalogs, graph, offered) : [])]
  // A view also teaches the blocks its course takes from another subject, so its catalog is read with their goals.
  const taught = allLandscapes.map((landscape) => withLentGoals(root, landscape as unknown as SkillLandscape))
  const canonicalByLandscape = new Map(taught.map((landscape) => [landscape.landscapeId, landscape]))
  const taughtGraph = new UnitGraph(taught as unknown as UnitGraphLandscape[])
  const materials = existsSync(resolve(root, 'curricula/unit-learning-materials.json')) ? readUnitMapMaterials(resolve(root, 'curricula')) : []
  // Each Gymnasium subject as delivered without a view; its name is the folder of its views, else its catalog's subject
  // in the folders' spelling (lower case, words joined by hyphens).
  const folderOf = new Map(views.map(view => [String(view.landscapeId), subjectByView.get(view)]))
  const catalogs: SourceCatalogWithoutView[] = landscapes.filter(landscape => catalogUnitsApply(landscape)).map(landscape => ({
    subject: folderOf.get(landscape.landscapeId)
      ?? String((landscape as { subject?: unknown }).subject ?? landscape.landscapeId).toLowerCase().split(/\s+/u).join('-'),
    landscape: landscape as unknown as SkillLandscape,
  }))
  const viewCheck = checkViewLearningUnits(views, canonicalByLandscape, taughtGraph, undefined, { materials, catalogs })
  for (const ledger of result.ledgers) {
    const open = ledger.unownedGoals
    console.log(`${ledger.landscapeId} (${ledger.completeness}): ${ledger.ownedGoals}/${ledger.atomicGoals} atomic goals owned;`
      + ` without unit: ${open.ordinary} ordinary, ${open.assessment} assessment, ${open.memory} memory, ${open.orientation} orientation`)
    for (const unit of result.units.filter((summary) => summary.landscapeId === ledger.landscapeId)) {
      const own = unit.ownGoals
      console.log(`  ${unit.unitId}: ${unit.structurallyValid ? 'valid' : 'INVALID'};`
        + ` own ${own.ordinary} ordinary, ${own.assessment} assessment, ${own.memory} memory, ${own.orientation} orientation;`
        + ` total scope ${unit.totalScope}; reviewed coverage ${unit.goalsWithoutReviewedCoverage.length === 0 ? 'complete'
          : `missing for ${unit.goalsWithoutReviewedCoverage.length} goal(s)`}`)
    }
  }
  for (const finding of findings) {
    console.error(`${finding.code} ${finding.landscapeId}${finding.unitId ? `/${finding.unitId}` : ''}: ${finding.message}`)
  }
  // Views: level 1 is an error; levels 2 and 3 go to the report.
  const viewErrors = viewCheck.report.filter((finding) => finding.level === 1)
  for (const finding of viewErrors) {
    console.error(`${finding.code ?? finding.rule} view ${finding.configuration ?? finding.viewId}${finding.unitId ? `/${finding.unitId}` : ''}: ${finding.message}`)
  }
  const reported: ReportedView[] = views.map((view) => {
    const scope = view.scope && typeof view.scope === 'object' ? view.scope as Record<string, string> : {}
    return { viewId: String(view.viewId), subject: subjectByView.get(view) ?? String(view.landscapeId), landscapeId: String(view.landscapeId),
      ...(scope.jurisdiction ? { jurisdiction: scope.jurisdiction } : {}),
      ...(typeof view.viewFormatVersion === 'string' ? { viewFormatVersion: view.viewFormatVersion } : {}) }
  })
  if (viewCheck.configurations.length) {
    const report = buildViewUnitFindingsReport(viewCheck, reported, taughtGraph,
      new Map(catalogs.map(({ landscape }) => [landscape.landscapeId, catalogScopes(landscape.landscapeId, views)])))
    const reportPath = resolve(root, options.report)
    mkdirSync(dirname(reportPath), { recursive: true })
    writeFileSync(reportPath, `${JSON.stringify(report)}\n`)
    console.log(formatViewUnitFindingsSummary(report))
    if (report.catalogs.length) console.log(`\n${formatCatalogUnitsSummary(report)}`)
    console.log(`View unit findings (levels 1 to 3) written to ${relative(root, reportPath)}`)
  }
  const total = findings.length + viewErrors.length
  const offeredNote = offered ? `, ${offered.length} offered membership classes checked` : ''
  const viewNote = `, ${viewCheck.configurations.length - viewCheck.catalogs.length} view configuration(s), ${viewCheck.catalogs.length} subject(s) `
    + `without a view, ${viewErrors.length} level 1 view finding(s)`
  console.log(`Learning-unit validation ${total ? 'FAILED' : 'passed'}: ${landscapes.length} landscape(s), ${result.units.length} unit(s), ${total} finding(s)${offeredNote}${viewNote}`)
  return total ? 1 : 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main()
}
