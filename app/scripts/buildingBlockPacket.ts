// SPDX-License-Identifier: Apache-2.0
/**
 * Reader packets for the recorded criteria 1 and 3 of M9 (docs/concept/curriculum-quality-and-human-trial.en.md,
 * section 1.6): one pair of files per building block of the Linear Algebra course, for a reader who did not build it.
 *
 *   tsx scripts/buildingBlockPacket.ts --out <directory outside the repository> [--lang de|en] [--block <label or unitId>]...
 *
 * Part A is what a learner has: the block's title and big question, its goals in learning order with their texts,
 * goal images, idea comics, lecture segments and the prior knowledge that the knowledge context secures, and the
 * closing task as the learner reads it. Part B is what a grader has: the model solution, the scoring steps, the pass
 * mark, the named indispensable performances and the block's cards. A third file holds the full texts of the prior
 * goals, which part A only summarizes, for a reader who needs to look one up. The label of a block is the short key of
 * its closing task as scripts/progress_linear_algebra.py derives it.
 *
 * The digests printed for each block are those of the central report (generateBuildingBlockQualityStatus), so a
 * reading made from a packet binds to exactly what the report evaluates. The prior knowledge listed in part A is
 * checked against the report's priorKnowledgeSha256. Packets quote no MIT material: lecture and problem-set links
 * are named only. Write them outside the repository.
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { courses, generateBuildingBlockQualityStatus, performancesFile } from './generateBuildingBlockQualityStatus'
import { buildingBlockPriorKnowledge, type IndispensablePerformances } from './lib/buildingBlockQuality'
import { KnowledgeContextIndex, type ContextLandscape } from './lib/knowledgeContext'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
/** The Linear Algebra course, the one course of the report today. */
const packetCourse = courses[0]
const comicSets = 'scripts/config/comic-sets.json'

type Language = 'de' | 'en'
interface Link {
  type?: string; title?: string; titleEn?: string; url?: string; urlEn?: string; sections?: string[]
  description?: string; descriptionEn?: string; altText?: string; altTextEn?: string; resourceType?: string; provider?: string
}
interface Step { id: string; points: number; description?: string; descriptionEn?: string }
interface Goal {
  id: string; shortKey?: string; title?: string; titleEn?: string; description?: string; descriptionEn?: string
  semanticKind?: string; nodeKind?: string; requires?: string[]; contains?: string[]; resourceLinks?: Link[]
  learningUnit?: { promise?: string; promiseEn?: string }
  examData?: {
    coveredGoalIds?: string[]; taskContent?: string; taskContentEn?: string; solutionContent?: string; solutionContentEn?: string
    scoring?: { maxPoints: number; passingPoints: number; steps: Step[] }
  }
}
interface Card { id: string; front?: unknown; back?: unknown; originGoalIds?: string[] }
interface ComicSide {
  title?: string; summary?: string; coreIdea?: string; stumblingBlock?: string; openQuestion?: string
  openQuestionAnswer?: string; panels?: string[]; altText?: string
}
interface Handout { goalId: string; assetSlug?: string; de?: ComicSide; en?: ComicSide }

/** The label of a block: the short key of its closing task without the course prefix and "-closing-task". */
export const blockLabel = (shortKey: string | undefined) =>
  (shortKey ?? '').replace(/^linear-algebra-/, '').replace('-closing-task', '').toLowerCase()

const readJson = <T>(path: string): T => JSON.parse(readFileSync(join(root, path), 'utf8')) as T

/** A tracked file; a sparse checkout that leaves it out is read from HEAD. */
function trackedFile(path: string): { text: string; source: 'worktree' | 'HEAD' } | null {
  if (existsSync(join(root, path))) return { text: readFileSync(join(root, path), 'utf8'), source: 'worktree' }
  try {
    return { text: execFileSync('git', ['-C', root, 'show', `HEAD:${path}`], { encoding: 'utf8', maxBuffer: 64 << 20 }), source: 'HEAD' }
  } catch {
    return null
  }
}

/** The idea comics of the course, keyed by goal ID, as the comic manifests list them. */
function comicsByGoal(landscapeId: string): { comics: Map<string, Handout>; notes: string[] } {
  const comics = new Map<string, Handout>()
  const notes: string[] = []
  const config = trackedFile(comicSets)
  if (!config) return { comics, notes: [`${comicSets} is missing: no comics in the packets`] }
  for (const path of (JSON.parse(config.text) as { manifests?: string[] }).manifests ?? []) {
    const manifest = trackedFile(path)
    if (!manifest) { notes.push(`${path} is missing: its comics are left out`); continue }
    if (manifest.source === 'HEAD') notes.push(`${path} read from HEAD (not in this checkout)`)
    const data = JSON.parse(manifest.text) as { landscapeId?: string; handouts?: Handout[] }
    if (data.landscapeId !== landscapeId) continue
    for (const handout of data.handouts ?? []) comics.set(handout.goalId, handout)
  }
  return { comics, notes }
}

/** The competence sentence of a description: its first paragraph, cut after the first sentence when that is long. */
export function shortDescription(description: string | undefined): string {
  const paragraph = (description ?? '').trim().split(/\n\s*\n/u)[0].replace(/\s+/gu, ' ').trim()
  if (paragraph.length <= 320) return paragraph
  // A sentence ends at ". " before a capital, a formula or a digit, never after an abbreviation such as "z. B.".
  const end = /(?<![\s(][a-zäöüA-ZÄÖÜ]|\b(?:bzw|vgl|etc|ca|Nr|Abschn|ggf|usw|e\.g|i\.e|resp))[.!?](?=\s+[A-ZÄÖÜ$(0-9*])/u.exec(paragraph)
  return end && end.index >= 60 ? paragraph.slice(0, end.index + 1) : paragraph
}

/** Goals in contains order, each after the goals of the same block it requires. */
function learningOrder(ids: string[], goals: Map<string, Goal>): string[] {
  const inside = new Set(ids)
  const placed: string[] = []
  const visiting = new Set<string>()
  const visit = (id: string) => {
    if (placed.includes(id) || visiting.has(id)) return
    visiting.add(id)
    for (const required of goals.get(id)?.requires ?? []) if (inside.has(required)) visit(required)
    visiting.delete(id)
    placed.push(id)
  }
  ids.forEach(visit)
  return placed
}

const field = (goal: Goal | undefined, name: 'title' | 'description', language: Language) =>
  (language === 'en' ? goal?.[`${name}En`] : undefined) ?? goal?.[name] ?? ''
const linkText = (link: Link, language: Language) => ({
  title: (language === 'en' ? link.titleEn : undefined) ?? link.title ?? '',
  description: (language === 'en' ? link.descriptionEn : undefined) ?? link.description ?? '',
  altText: (language === 'en' ? link.altTextEn : undefined) ?? link.altText ?? '',
  url: (language === 'en' ? link.urlEn : undefined) ?? link.url ?? '',
})
const points = (value: number) => Number.isInteger(value) ? String(value) : String(value).replace(/0+$/u, '')

export interface PacketBlock {
  order: number; label: string; unitId: string; title: string; part: string; taskId: string; taskShortKey: string
  goalIds: string[]; priorGoalIds: string[]; assessmentOnlyGoalIds?: string[]
  contentSha256: string; priorKnowledgeSha256: string
  maxPoints: number | null; passingPoints: number | null; linkedExams: string[]; partA: string; partB: string; prior: string
}

/** The two packets of every building block, in course order. */
export function buildPackets(language: Language = 'de'): { blocks: PacketBlock[]; landscapeId: string; notes: string[] } {
  const course = readJson<{ landscapeId: string; goals: Goal[] }>(`${packetCourse.directory}/${packetCourse.catalog}`)
  const status = generateBuildingBlockQualityStatus()
  const row = status.courses.find(entry => entry.landscapeId === course.landscapeId)
  assert.ok(row, `The building-block report has no row for ${course.landscapeId}`)
  const goals = new Map(course.goals.map(goal => [goal.id, goal]))
  const named = readJson<IndispensablePerformances>(`${packetCourse.directory}/${performancesFile}`).assessments
  const deckDirectory = `${packetCourse.directory}/json`
  const cards = readdirSync(join(root, deckDirectory)).filter(name => new RegExp(`_deck\\.${language}\\.json$`).test(name)).sort()
    .flatMap(name => readJson<{ cards: Card[] }>(`${deckDirectory}/${name}`).cards)
  const { comics, notes } = comicsByGoal(course.landscapeId)
  const knowledge = new KnowledgeContextIndex([course as unknown as ContextLandscape])
  const parts = new Map<string, string>()
  const blocks = row.buildingBlocks.map((block, index): PacketBlock => {
    const task = goals.get(block.taskId ?? '')
    assert.ok(task?.examData?.scoring, `Block ${block.unitId} has no scored closing task`)
    const label = blockLabel(task.shortKey)
    const { priorGoalIds: priorIds, assessmentOnlyGoalIds, priorKnowledgeSha256 } =
      buildingBlockPriorKnowledge(knowledge, block.goalIds, task.id)
    const prior = new Set(priorIds)
    assert.equal(priorKnowledgeSha256, block.priorKnowledgeSha256,
      `The prior knowledge of ${label} differs from the report's: buildingBlockPacket.ts no longer reads it as evaluateBuildingBlocks does`)
    const cluster = goals.get(block.unitId)!
    const part = block.partId ? field(goals.get(block.partId), 'title', language) : ''
    if (block.partId && !parts.has(block.partId)) parts.set(block.partId, part)
    const ordered = learningOrder(block.goalIds, goals)
    const promise = language === 'en' ? block.promiseEn || block.promise : block.promise
    const exam = task.examData!
    const scoring = exam.scoring!
    const linkedExams = (task.resourceLinks ?? []).filter(link => link.type === 'practice' && /exam/iu.test(link.url ?? ''))
      .map(link => `${link.titleEn ?? link.title} (${link.url})`)

    const a: string[] = [
      `# Part A · What the learner has · ${field(cluster, 'title', language)}`,
      '',
      `Course: Linear Algebra (SkillPilot), aligned with MIT 18.06 (MIT OpenCourseWare).`
        + ` Building block ${index + 1} of ${row.buildingBlocks.length}${part ? `, in “${part}”` : ''}.`,
      `Language of the course texts below: ${language === 'de' ? 'German (the course\'s first language)' : 'English'}.`,
      '',
      `## Big question of the block`,
      '',
      promise,
      '',
      `## Learning goals in learning order`,
      '',
      'Each goal text is what the learner reads in the goal card and what the coach teaches from. Images and comics',
      'are given by their titles and descriptions. Lecture segments of MIT 18.06 are linked from the goal; their',
      'content is not part of this packet.',
    ]
    ordered.forEach((goalId, position) => {
      const goal = goals.get(goalId)!
      a.push('', `### ${position + 1}. ${field(goal, 'title', language)}`, '', field(goal, 'description', language).trim())
      const inside = (goal.requires ?? []).filter(id => block.goalIds.includes(id))
      const outside = (goal.requires ?? []).filter(id => !block.goalIds.includes(id) && goals.get(id)?.semanticKind === 'curricularAtomic')
      if (inside.length || outside.length) {
        a.push('', `Builds directly on: ${[...inside.map(id => `“${field(goals.get(id), 'title', language)}” (this block)`),
          ...outside.map(id => `“${field(goals.get(id), 'title', language)}” (prior knowledge)`)].join('; ')}.`)
      }
      for (const link of (goal.resourceLinks ?? []).filter(entry => entry.type === 'goal-visualization')) {
        const text = linkText(link, language)
        a.push('', `Goal image “${text.title}”: ${text.altText}`)
      }
      const comic = comics.get(goalId)?.[language] ?? (comics.has(goalId) ? comics.get(goalId)!.de : undefined)
      if (comic) {
        a.push('', `Idea comic “${comic.title ?? ''}” (four panels, shown with its page):`)
        if (comic.summary) a.push(`- In one sentence: ${comic.summary}`)
        for (const panel of comic.panels ?? []) a.push(`- ${panel}`)
        if (comic.coreIdea) a.push(`- Core idea: ${comic.coreIdea}`)
        if (comic.stumblingBlock) a.push(`- Stumbling block: ${comic.stumblingBlock}`)
        if (comic.openQuestion) a.push(`- Pilot's question: ${comic.openQuestion}`)
        if (comic.openQuestionAnswer) a.push(`- Its answer on the page: ${comic.openQuestionAnswer}`)
      }
      const lectures = (goal.resourceLinks ?? []).filter(entry => entry.type === 'concept' && entry.resourceType === 'video')
      if (lectures.length) {
        a.push('', 'Lecture segments (links only):')
        for (const link of lectures) {
          const text = linkText(link, language)
          a.push(`- ${text.title}${text.description ? ` · ${text.description}` : ''}`)
        }
      }
    })
    a.push('', '## Prior knowledge the knowledge context secures', '')
    const ordering = new Map(course.goals.map((goal, position) => [goal.id, position]))
    const inCourseOrder = (ids: string[]) => [...ids].sort((x, y) => (ordering.get(x) ?? 0) - (ordering.get(y) ?? 0))
    const priorInOrder = inCourseOrder(priorIds)
    const summary = (id: string) => `- **${field(goals.get(id), 'title', language)}**: ${shortDescription(field(goals.get(id), 'description', language))}`
    if (!priorIds.length) a.push('None: the goals of this block require no goal of the course outside the block.')
    else {
      a.push('These goals of earlier blocks are required, directly or transitively, by the goals of this block. A learner',
        'may use what they develop. Rule of the knowledge context: what a goal of the course develops may be used only if',
        'that goal is secured; what no goal of the course develops counts as baseline knowledge and is judged by review.', '')
      a.push(...priorInOrder.map(summary))
    }
    const fullPrior = [`# Prior knowledge in full · ${field(cluster, 'title', language)}`, '',
      'The complete goal texts of the prior knowledge that part A summarizes, in course order.']
    if (!priorIds.length) fullPrior.push('', 'None.')
    for (const id of priorInOrder) fullPrior.push('', `## ${field(goals.get(id), 'title', language)}`, '', field(goals.get(id), 'description', language).trim())
    if (assessmentOnlyGoalIds.length) {
      const heading = 'Additional prior knowledge for the closing task only'
      const scope = 'The closing task requires these earlier goals directly or transitively. Assume them only when solving the task. '
        + 'The learning goals of this block must be teachable without them.'
      const additional = inCourseOrder(assessmentOnlyGoalIds)
      a.push('', `### ${heading}`, '', scope, '', ...additional.map(summary))
      fullPrior.push('', `## ${heading}`, '', scope)
      for (const id of additional) fullPrior.push('', `### ${field(goals.get(id), 'title', language)}`, '', field(goals.get(id), 'description', language).trim())
    }
    a.push('', `## Closing task · ${field(task, 'title', language)}`, '', field(task, 'description', language).trim(), '',
      (language === 'en' ? exam.taskContentEn : undefined) ?? exam.taskContent ?? '')
    const practice = (task.resourceLinks ?? []).filter(link => link.type === 'practice')
    if (practice.length) {
      a.push('', '## Practice linked from the closing task (links only, solutions not shown)', '')
      for (const link of practice) {
        const text = linkText(link, language)
        a.push(`- ${text.title}${link.sections?.length ? ` · ${link.sections.join(', ')}` : ''}${text.description ? ` · ${text.description}` : ''}`)
      }
    }

    const b: string[] = [
      `# Part B · What the grader has · ${field(cluster, 'title', language)}`,
      '',
      `## Model solution`,
      '',
      ((language === 'en' ? exam.solutionContentEn : undefined) ?? exam.solutionContent ?? '').trim(),
      '',
      `## Scoring: ${points(scoring.maxPoints)} points, pass mark ${points(scoring.passingPoints)}`,
      '',
    ]
    for (const step of scoring.steps) {
      b.push(`- \`${step.id}\` (${points(step.points)} P): ${((language === 'en' ? step.descriptionEn : undefined) ?? step.description ?? '').trim()}`)
    }
    const performances = named[task.id]?.performances ?? []
    b.push('', '## Indispensable performances', '',
      'A script that leaves out one performance entirely and earns every other step must stay below the pass mark.',
      '`partialPoints` is what the steps of the performance still give without it; the ceiling is the highest total then.', '')
    if (!performances.length) b.push('None named.')
    for (const performance of performances) {
      const computed = block.performances.find(entry => entry.id === performance.id)
      b.push(`- **${language === 'en' ? performance.labelEn : performance.label}** (\`${performance.id}\`): steps ${performance.steps.map(id => `\`${id}\``).join(', ')};`
        + ` goals ${performance.goalIds.map(id => `“${field(goals.get(id), 'title', language)}”`).join(', ')};`
        + ` partial points ${points(performance.partialPoints)}; ceiling ${computed ? points(computed.ceiling) : '?'} of ${points(scoring.maxPoints)}`
        + ` (${computed?.holds ? 'below' : 'not below'} the pass mark ${points(scoring.passingPoints)})`)
    }
    // Unit membership needs one matching origin. Release in the full course needs every origin.
    // Report what this path prepares, independently of any particular learner's progress.
    const prepared: string[] = []
    const deferred: string[] = []
    for (const card of cards) {
      const origins = card.originGoalIds ?? []
      if (!origins.some(id => block.goalIds.includes(id))) continue
      const outside = origins.filter(id => !block.goalIds.includes(id))
      const lines = [`- Front: ${String(card.front ?? '').trim()}`, `  Back: ${String(card.back ?? '').trim()}`]
      if (outside.length) {
        const sources = origins.map(id => {
          const scope = block.goalIds.includes(id) ? 'this block' : prior.has(id) ? 'prior knowledge' : 'additional goal'
          return `“${field(goals.get(id), 'title', language)}” (${scope}, \`${id}\`)`
        })
        lines.push(`  Shared card \`${card.id}\` requires a pass on every listed goal.\n  ${sources.join(', ')}.`)
      }
      const section = outside.some(id => !prior.has(id)) ? deferred : prepared
      section.push(lines.join('\n'))
    }
    b.push('', `## Cards of the block (${prepared.length})`, '', ...prepared)
    if (!prepared.length) b.push('None.')
    if (deferred.length) {
      b.push('', `## Shared cards requiring additional goals (${deferred.length})`, '',
        'The block and its secured prior knowledge alone do not unlock these cards.', '', ...deferred)
    }
    return {
      order: index + 1, label, unitId: block.unitId, title: field(cluster, 'title', language), part, taskId: task.id,
      taskShortKey: task.shortKey ?? '', goalIds: ordered, priorGoalIds: priorIds,
      ...(assessmentOnlyGoalIds.length ? { assessmentOnlyGoalIds } : {}),
      contentSha256: block.contentSha256, priorKnowledgeSha256: block.priorKnowledgeSha256,
      maxPoints: scoring.maxPoints, passingPoints: scoring.passingPoints, linkedExams,
      partA: a.join('\n').replace(/\n{3,}/gu, '\n\n') + '\n', partB: b.join('\n').replace(/\n{3,}/gu, '\n\n') + '\n',
      prior: fullPrior.join('\n') + '\n',
    }
  })
  assert.equal(new Set(blocks.map(block => block.label)).size, blocks.length, 'Two blocks share a label')
  return { blocks, landscapeId: course.landscapeId, notes }
}

function parseArgs(args: string[]) {
  const options: { out?: string; language: Language; blocks: string[] } = { language: 'de', blocks: [] }
  for (let index = 0; index < args.length; index++) {
    const flag = args[index]
    const value = () => {
      const next = args[++index]
      if (!next || next.startsWith('--')) throw new Error(`${flag} requires a value`)
      return next
    }
    if (flag === '--out') options.out = value()
    else if (flag === '--lang') {
      const language = value()
      if (language !== 'de' && language !== 'en') throw new Error('--lang must be de or en')
      options.language = language
    } else if (flag === '--block') options.blocks.push(value())
    else throw new Error(`Unknown argument: ${flag}`)
  }
  if (!options.out) throw new Error('Give --out <directory outside the repository>')
  return options as Required<typeof options>
}

function main() {
  const options = parseArgs(process.argv.slice(2))
  const out = resolve(options.out)
  const inside = relative(root, out)
  if (!inside.startsWith('..') && !inside.startsWith('/')) throw new Error(`Refusing to write packets inside the repository: ${out}`)
  const { blocks, landscapeId, notes } = buildPackets(options.language)
  const wanted = options.blocks.length
    ? blocks.filter(block => options.blocks.includes(block.label) || options.blocks.includes(block.unitId)) : blocks
  const unknown = options.blocks.filter(key => !blocks.some(block => block.label === key || block.unitId === key))
  if (unknown.length) throw new Error(`Unknown block: ${unknown.join(', ')}`)
  mkdirSync(out, { recursive: true })
  for (const block of wanted) {
    const stem = `${String(block.order).padStart(2, '0')}-${block.label}`
    writeFileSync(join(out, `${stem}-a.md`), block.partA)
    writeFileSync(join(out, `${stem}-b.md`), block.partB)
    writeFileSync(join(out, `${stem}-prior.md`), block.prior)
  }
  const index = { landscapeId, language: options.language, blocks: blocks.map(block => Object.fromEntries(Object.entries(block).filter(([key]) => !['partA', 'partB', 'prior'].includes(key)))) }
  writeFileSync(join(out, 'index.json'), JSON.stringify(index, null, 2) + '\n')
  for (const note of notes) console.error('note: ' + note)
  console.log('| # | Label | Unit | contentSha256 | priorKnowledgeSha256 | Goals | Prior | Points |')
  console.log('| --- | --- | --- | --- | --- | --- | --- | --- |')
  for (const block of wanted) {
    console.log(`| ${block.order} | ${block.label} | ${block.unitId} | ${block.contentSha256} | ${block.priorKnowledgeSha256}`
      + ` | ${block.goalIds.length} | ${block.priorGoalIds.length}${block.assessmentOnlyGoalIds ? ' + ' + block.assessmentOnlyGoalIds.length + ' for the task' : ''}`
      + ` | ${block.passingPoints}/${block.maxPoints} |`)
  }
  console.log(`${wanted.length} of ${blocks.length} blocks written to ${out}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main()
  } catch (error) {
    console.error(`buildingBlockPacket: ${error instanceof Error ? error.message : String(error)}`)
    process.exitCode = 2
  }
}
