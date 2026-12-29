// SPDX-License-Identifier: Apache-2.0
/**
 * Reader packets for the recorded criteria of M9: one building block of the canonical course of a school subject,
 * for a reader who did not build it.
 *
 *   tsx scripts/schoolBuildingBlockPacket.ts --out <directory outside the repository> --block <unitId prefix>... [--lang de|en]
 *
 * `-a.md` is what the learner has: question, goals with their lessons, comics and exercises, prior knowledge and the
 * closing task. `-b.md` is for the grader: model solution, scoring, indispensable performances and cards. `-prior.md`
 * holds the texts of the prior goals. The digests are those of the report, so a reading binds to exactly what the report evaluates.
 * Only the English texts of a goal image belong to its English edition, which has a review of its own (goal_image_editions.mjs).
 * Formulas that only one language has are named with the packet: correcting them after the reading would make it void.
 */
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import type { LearningGoal, ResourceLink } from '../src/landscapeTypes'
import { readSchoolCourses } from './generateSchoolBuildingBlockStatus'
import { comicLines, linkText } from './lib/buildingBlockResources'
import { blockCards, buildingBlockPriorKnowledge } from './lib/buildingBlockQuality'
import { evaluateSchoolCourse, withLesson } from './lib/schoolBuildingBlocks'
import { checkTwoLanguages, compareTexts } from './lib/twoLanguageCheck'

type Language = 'de' | 'en'
const courseNames: Record<string, string> = { mathematik: 'Mathematics', physik: 'Physics', chemie: 'Chemistry', biologie: 'Biology',
  wirtschaft: 'Economics', 'politik-und-wirtschaft': 'Politics and Economics' }
type Goal = LearningGoal & { titleEn?: string; descriptionEn?: string; semanticKind?: string; resourceLinks?: ResourceLink[]
  examData?: { taskContent?: string; taskContentEn?: string; solutionContent?: string; solutionContentEn?: string
    scoring?: { maxPoints: number; passingPoints: number; steps: { id: string; points: number; description?: string; descriptionEn?: string }[] } } }
interface Exercise { title: string; prompt: string; hint: string; solution: string; evidenceCriteria?: string[] }

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

/** A school goal asks for its own lesson; an earlier goal is read with its lesson where it has one. */
export function schoolPackets(prefixes: string[], language: Language) {
  const packets = readSchoolCourses().flatMap(({ course, catalog, input }) => {
    // A shared block is read once, in the course that owns it.
    const wanted = course.blocks.filter(block => !block.from && prefixes.some(prefix => block.id.startsWith(prefix)))
    if (!wanted.length) return []
    const results = evaluateSchoolCourse({ ...course, blocks: wanted }, catalog, input).buildingBlocks
    const text = (goal: { [key: string]: unknown } | undefined, field: string) =>
      String((language === 'en' ? goal?.[field + 'En'] : undefined) ?? goal?.[field] ?? '').trim()
    const known = (id: string) => withLesson(input.knowledge.graph.goal(input.knowledge.resolveAtomicGoal(id)) as unknown as Goal, input.lessons)
    return wanted.map((block, index) => {
      const result = results[index]
      const task = result.taskId ? known(result.taskId) : undefined
      const { priorGoalIds, assessmentOnlyGoalIds, priorKnowledgeSha256 } =
        buildingBlockPriorKnowledge(input.knowledge, block.goalIds, result.taskId)
      assert.equal(priorKnowledgeSha256, result.priorKnowledgeSha256)
      const a = [`# Part A · What the learner has · ${text({ ...block }, 'title')}`, '',
        `Course: ${courseNames[course.subject]}, German Gymnasium, canonical course without a Land.`,
        `Place: ${block.term}, level ${block.level} (I grades 5 to 10, E introductory phase, G basic course, L advanced course, X extension).`,
        `Unit: ${block.id}. contentSha256 ${result.contentSha256}. priorKnowledgeSha256 ${priorKnowledgeSha256}.`, '',
        '## Big question of the block', '', text({ ...block }, 'question'), '', '## Learning goals in learning order', '',
        'Each text is what the coach teaches from and what the learner can open at the goal.']
      for (const [position, id] of block.goalIds.entries()) {
        const goal = known(id)
        a.push('', `### ${position + 1}. ${text({ ...goal }, 'title')}`, '', text({ ...goal }, 'description'))
        for (const link of (goal.resourceLinks ?? []).filter(entry => entry.type === 'goal-visualization')) {
          const image = linkText(link, language)
          const standard = `${language === 'en' ? 'Visualisation for the learning goal' : 'Visualisierung zum Lernziel'}: ${text({ ...goal }, 'title')}.`
          const more = (image.description.startsWith(standard) ? image.description.slice(standard.length) : image.description).trim()
          a.push('', `Goal image “${image.title}”: ${image.altText}${more && `\n\nExplanation beside the image: ${more}`}`)
        }
        a.push(...comicLines(input.comics.get(id), language))
        // Two units can share one exercise. The learner meets it once.
        const own = new Map(input.exercises.filter(entry => entry.goalId === id).map(entry => [JSON.stringify(entry[language]), entry[language] as Exercise]))
        for (const exercise of own.values()) {
          a.push('', `#### Exercise “${exercise.title}”`, '', exercise.prompt, '', `Hint on request: ${exercise.hint}`, '',
            `Solution to compare afterwards: ${exercise.solution}`)
          if (exercise.evidenceCriteria?.length) a.push('', 'The coach judges by:', ...exercise.evidenceCriteria.map(line => `- ${line}`))
        }
      }
      a.push('', `## Prior knowledge that the course secures (${priorGoalIds.length} goals; texts in the prior file)`, '',
        ...priorGoalIds.map(id => `- ${text({ ...known(id) }, 'title')}`))
      if (assessmentOnlyGoalIds.length) a.push('', '## Additional prior knowledge for the closing task only', '',
        ...assessmentOnlyGoalIds.map(id => `- ${text({ ...known(id) }, 'title')}`))
      a.push('', '## Closing task', '', task ? text({ ...task.examData }, 'taskContent') : 'None yet.')
      const scoring = task?.examData?.scoring
      const b = [`# Part B · For the grader · ${text({ ...block }, 'title')}`, '', '## Model solution', '',
        text({ ...task?.examData }, 'solutionContent'), '', `## Scoring: ${scoring?.maxPoints} points, pass mark ${scoring?.passingPoints}`, '',
        ...(scoring?.steps ?? []).map(step => `- \`${step.id}\` (${step.points} P): ${text({ ...step }, 'description')}`),
        '', '## Indispensable performances', '', 'A script that omits one performance entirely and earns every other step has to stay below the pass mark.', '',
        ...result.performances.map(performance => `- \`${performance.id}\`: ceiling ${performance.ceiling}, ${performance.holds ? 'below' : 'not below'} the pass mark`),
        ...(task ? (input.performances?.assessments[task.id]?.performances ?? []).map(performance =>
          `- \`${performance.id}\` ${language === 'en' ? performance.labelEn : performance.label}: steps ${performance.steps.join(', ')}; partial points ${performance.partialPoints}`) : [])]
      const cards = blockCards(input.decks, block.goalIds).filter(entry => language === 'en' ? entry.deck.endsWith('.en.json') : !entry.deck.endsWith('.en.json'))
      b.push('', `## Cards (${cards.length})`, '', ...cards.map((card: Record<string, unknown>) => `- ${String(card.front ?? '').trim()}\n  → ${String(card.back ?? '').trim()}`))
      const prior = ['# Texts of the prior goals', ...[...priorGoalIds, ...assessmentOnlyGoalIds].flatMap(id =>
        ['', `## ${text({ ...known(id) }, 'title')}`, '', text({ ...known(id) }, 'description')])]
      const uneven = [...block.goalIds, ...(result.taskId ? [result.taskId] : [])].flatMap(id => [
        ...checkTwoLanguages({ goals: [input.knowledge.graph.goal(input.knowledge.resolveAtomicGoal(id))] }, () => null).findings,
        ...input.lessons.filter(entry => entry.goalId === id).map(entry =>
          ({ element: 'lesson', ...compareTexts([entry.de], [entry.en], 'multiset') })),
        ...input.exercises.filter(entry => entry.goalId === id).map(entry => {
          const texts = (exercise: unknown) => [(exercise as Exercise).prompt, (exercise as Exercise).hint, (exercise as Exercise).solution]
          return { element: 'exercise', ...compareTexts(texts(entry.de), texts(entry.en), 'multiset') }
        }),
      ].filter(row => row.onlyMain.length || row.onlyEnglish.length)
        .map(row => `${id.slice(0, 8)} ${row.element}: only German ${JSON.stringify(row.onlyMain)}, only English ${JSON.stringify(row.onlyEnglish)}`))
      return { unitId: block.id, title: block.title, contentSha256: result.contentSha256, priorKnowledgeSha256, uneven,
        a: a.join('\n') + '\n', b: b.join('\n') + '\n', prior: prior.join('\n') + '\n' }
    })
  })
  for (const prefix of prefixes) assert.equal(packets.filter(packet => packet.unitId.startsWith(prefix)).length, 1, `Expected one block for ${prefix}`)
  return packets
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { out: { type: 'string' }, block: { type: 'string', multiple: true }, lang: { type: 'string', default: 'de' } } })
  assert(values.out && values.block?.length && (values.lang === 'de' || values.lang === 'en'), 'Give --out, at least one --block and --lang de or en')
  const out = resolve(values.out)
  assert(relative(root, out).startsWith('..'), 'Write packets outside the repository')
  mkdirSync(out, { recursive: true })
  for (const packet of schoolPackets(values.block, values.lang)) {
    const stem = join(out, `${packet.unitId.slice(0, 8)}.${values.lang}`)
    writeFileSync(`${stem}-a.md`, packet.a)
    writeFileSync(`${stem}-b.md`, packet.b)
    writeFileSync(`${stem}-prior.md`, packet.prior)
    console.log(packet.unitId, packet.title, packet.contentSha256, `${packet.a.length + packet.b.length + packet.prior.length} characters`)
    for (const line of packet.uneven) console.log('  different formulas ·', line)
  }
}
