// Plays the portal cases of the ChatGPT submission against a live origin with a real model:
// a fresh sample learner per positive case (the review page's own logic), the ordinary learning start,
// the case's learner messages sent turn by turn to the Codex CLI (the engine of the local Codex chat),
// which talks to the live coach endpoint through its own OAuth sign-in. The tool calls are compared with
// the case file, the sample is deleted again and the CLI session is removed. Nothing visible is checked:
// no image, no card component, no voice. COACH_DRY_RUN=1 sends nothing to a model.
//
// usage (from the repository root):
//   npm --prefix app run run:openai-portal-cases -- https://host <submission.zip> [out dir] [P1 N1 …]
// Relative paths are read from the directory the command was started in. See
// docs/qa-ci/openai-portal-cases-on-production.md.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { requestOpenAiMcpStart } from '../src/coachVariants/openAiMcp/request'
import { reviewSamples, type ReviewCase } from '../src/utils/reviewSample'
import { withVerifiedSampleDeletion } from './lib/reviewSampleCleanup'
import { orientationFindings } from './lib/reviewOrientation'
// @ts-expect-error plain JavaScript module of the repository
import { bindDialogSubmissionPackage } from '../../scripts/openai_dialog_eval.mjs'

const usage = 'usage: runOpenAiPortalCasesOnOrigin.ts https://host <submission.zip> [out dir] [case ids]'
const [origin = '', zipArgument = '', ...rest] = process.argv.slice(2)
if (!/^https:\/\/[a-z0-9.-]+$/u.test(origin) || !zipArgument) {
  console.error(usage)
  process.exit(1)
}
// npm runs the script in app/; INIT_CWD is the directory the command was started in.
const startDirectory = process.env.INIT_CWD || process.cwd()
const root = fileURLToPath(new URL('../../', import.meta.url))
const outArgument = rest.length > 0 && !/^[A-Z]\d+$/u.test(rest[0]) ? rest.shift() : undefined
const wanted = rest
const zip = resolve(startDirectory, zipArgument)
const outDir = outArgument
  ? resolve(startDirectory, outArgument)
  : resolve(root, 'tmp/openai-portal-cases', new Date().toISOString().slice(0, 19).replaceAll(':', '-') + 'Z')
if (!existsSync(zip)) {
  console.error(`${usage}\nsubmission ZIP not found: ${zip}`)
  process.exit(1)
}

const server = 'skillpilot-coach'
const turnTimeoutMs = 300_000
const deleteTimeoutMs = 30_000
const dryRun = Boolean(process.env.COACH_DRY_RUN)
// The model and its reasoning effort are the CLI's defaults unless named. A desktop client shows the pair it uses
// (for example "GPT-6.2 Sol Mittel" is the effort "medium"); a replay that shall behave like that client names the same.
const optionName = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/
const model = process.env.COACH_MODEL || null
const reasoningEffort = process.env.COACH_REASONING_EFFORT || null
for (const [name, value] of [['COACH_MODEL', model], ['COACH_REASONING_EFFORT', reasoningEffort]] as const) {
  if (value !== null && !optionName.test(value)) throw new Error(`${name} must be a plain model or effort name`)
}
const appOnlyTools = new Set(['review_skillpilot_memory_practice_card'])
// As in scripts/openai_codex_journey_actor.mjs: only the coach connection, nothing else of the local Codex setup.
const disabledFeatures = ['apps', 'plugins', 'remote_plugin', 'hooks', 'memories', 'shell_tool', 'unified_exec',
  'multi_agent', 'multi_agent_v2', 'skill_mcp_dependency_install', 'skill_search', 'browser_use',
  'in_app_browser', 'computer_use', 'image_generation', 'view_image']
const authEnvironment = ['PATH', 'HOME', 'CODEX_HOME', 'XDG_CONFIG_HOME', 'XDG_DATA_HOME', 'LANG', 'LC_ALL', 'USER', 'LOGNAME',
  'SSL_CERT_FILE', 'SSL_CERT_DIR']
const codexEnvironment = Object.fromEntries(authEnvironment.filter(key => process.env[key]).map(key => [key, process.env[key] as string]))

const submission = new URL('../../ai/openai plugin/skillpilot-coach/submission/', import.meta.url)
const recipes = JSON.parse(readFileSync(new URL('review-recipes.json', submission), 'utf8')) as Record<string, ReviewCase['recipe'] & { language: ReviewCase['language'] }>
interface Turn { id: string; kind: 'prepared-start' | 'user' | 'ui'; text: string }
interface CaseFile {
  id: string; title: string; kind: string; turns: Turn[]; reviewPageDe?: { title: string; preparedState: string }
  tools: { required: string[]; forbidden: string[]; order: string[][] }
}
const portalCases = (JSON.parse(readFileSync(new URL('review-cases.json', submission), 'utf8')).cases as CaseFile[])
  .filter(item => /^[PN]\d$/u.test(item.id))
const unknown = wanted.filter(id => !portalCases.some(item => item.id === id))
const withoutRecipe = portalCases.filter(item => item.kind === 'positive' && !Object.hasOwn(recipes, item.id)).map(item => item.id)
if (unknown.length > 0 || withoutRecipe.length > 0) {
  console.error(unknown.length > 0 ? `${usage}\nnot a portal case: ${unknown.join(' ')}` : `positive case without a sample recipe: ${withoutRecipe.join(' ')}`)
  process.exit(1)
}
const cases = portalCases.filter(item => wanted.length === 0 || wanted.includes(item.id))
assert.ok(cases.length > 0, 'no such case')

const packaged = bindDialogSubmissionPackage(zip) as {
  report: { archiveSha256: string }
  instructions: { skill: string; policy: string }
  bindings: { packageMcpEndpoint: string }
}
// The coach address the checked ZIP declares.
const endpoint = packaged.bindings.packageMcpEndpoint
assert.match(endpoint, /^https:\/\//u, 'the ZIP names no coach endpoint')
const instructions = `${packaged.instructions.skill}\n\n${packaged.instructions.policy}`
mkdirSync(outDir, { recursive: true })
const redact = (text: string) => text.replace(/sps_[\w-]{20,}/gu, 'sps_[REDACTED]')
  .replace(/\beyJ[\w-]+\.[\w-]+\.[\w-]+\b/gu, '[REDACTED]')

interface ToolCall { tool: string; server: string; status: string; failed: boolean; reason?: string; argumentNames: string[] }
interface TurnResult {
  turn: string; skipped?: string; calls: ToolCall[]; codeModeExecs?: number; reply: string; error?: string; usage?: Record<string, number>
}
// The fields of `codex exec --json` events that are read here.
interface CodexEvent {
  type?: string; thread_id?: unknown; usage?: Record<string, number>
  item?: {
    type: string; text?: unknown; tool: string; server: string; status: string; error?: unknown
    arguments?: Record<string, unknown>; result?: { is_error?: boolean; isError?: boolean; content?: { text?: unknown }[] }
  }
}

function codexTurn(message: string, thread: string | null, cwd: string, log: string) {
  const settings = ['-c', 'approval_policy="never"', '-c', 'web_search="disabled"', '-c', 'project_doc_max_bytes=0',
    '-c', 'sandbox_mode="read-only"',
    '-c', `developer_instructions=${JSON.stringify(instructions)}`,
    '-c', `mcp_servers.${server}.url=${JSON.stringify(endpoint)}`,
    '-c', `mcp_servers.${server}.required=true`,
    '-c', `mcp_servers.${server}.default_tools_approval_mode="approve"`,
    ...(model ? ['-c', `model=${JSON.stringify(model)}`] : []),
    ...(reasoningEffort ? ['-c', `model_reasoning_effort=${JSON.stringify(reasoningEffort)}`] : []),
    ...disabledFeatures.flatMap(feature => ['--disable', feature])]
  const args = ['exec', ...(thread ? ['resume', thread] : []), '--json', '--skip-git-repo-check', '--ignore-user-config',
    '--ignore-rules', ...settings, '-']
  return new Promise<{
    thread: string | null; calls: ToolCall[]; codeModeExecs: number; reply: string; error?: string; usage?: Record<string, number>
  }>(finish => {
    const child = spawn('codex', args, { cwd, env: codexEnvironment, stdio: ['pipe', 'pipe', 'pipe'], timeout: turnTimeoutMs, killSignal: 'SIGKILL' })
    const lines: string[] = []
    const calls: ToolCall[] = []
    let codeModeExecs = 0
    let threadId = thread
    let reply = ''
    let error: string | undefined
    let usage: Record<string, number> | undefined
    let stderr = ''
    child.stderr.on('data', chunk => { stderr = (stderr + String(chunk)).slice(-2_000) })
    createInterface({ input: child.stdout }).on('line', line => {
      lines.push(redact(line))
      let event: CodexEvent
      try { event = JSON.parse(line) as CodexEvent } catch { return }
      if (event.type === 'thread.started' && typeof event.thread_id === 'string') threadId = event.thread_id
      if (event.type === 'error' || event.type === 'turn.failed') error = redact(JSON.stringify(event).slice(0, 600))
      if (event.type === 'turn.completed') usage = event.usage
      const item = event.item
      // Since Codex CLI 0.179 tool calls can run inside the code mode host: an `exec` item wraps the
      // MCP calls read below. It is the host's transport and is counted, not judged; shell and exec tools stay disabled.
      if (item?.type === 'tool_call' && item.tool === 'exec') {
        if (event.type === 'item.completed') codeModeExecs++
        return
      }
      if (event.type !== 'item.completed' || !item) return
      if (item.type === 'agent_message' && typeof item.text === 'string') reply = item.text
      if (item.type === 'mcp_tool_call') {
        const failed = item.status !== 'completed' || Boolean(item.error) || item.result?.is_error === true || item.result?.isError === true
        calls.push({
          tool: item.tool, server: item.server, status: item.status, failed,
          ...(failed ? { reason: failureReason(item) } : {}),
          argumentNames: Object.keys(item.arguments ?? {}).sort(),
        })
      } else if (!['agent_message', 'reasoning'].includes(item.type)) {
        calls.push({ tool: '(' + item.type + ')', server: '(host)', status: String(item.status ?? ''), failed: false, argumentNames: [] })
      }
    })
    child.once('error', failure => { error = 'could not start the Codex CLI: ' + failure.message })
    child.once('close', status => {
      writeFileSync(log, lines.join('\n') + '\n')
      if (status !== 0 && !error) error = `Codex CLI ended with status ${status}: ${redact(stderr.trim().split('\n').slice(-3).join(' | ')).slice(0, 500)}`
      finish({ thread: threadId, calls, codeModeExecs, reply, error, usage })
    })
    child.stdin.on('error', () => { error ??= 'could not send the message to the Codex CLI' })
    child.stdin.end(message)
  })
}

// The first text the host or the server gave for a call that did not succeed, redacted and short.
function failureReason(item: NonNullable<CodexEvent['item']>) {
  const error = item.error as { message?: unknown } | string | undefined
  const text = typeof error === 'string' ? error
    : typeof error?.message === 'string' ? error.message
      : item.result?.content?.find(part => typeof part.text === 'string')?.text
  return typeof text === 'string' ? redact(text).slice(0, 200) : undefined
}

// The CLI keeps a record of each session, start message included; true when it confirmed the removal.
function removeCodexSession(thread: string, cwd: string) {
  return new Promise<boolean>(finish => {
    const child = spawn('codex', ['delete', thread, '--force'], { cwd, env: codexEnvironment, stdio: 'ignore', timeout: deleteTimeoutMs, killSignal: 'SIGKILL' })
    child.once('error', () => finish(false))
    child.once('close', status => finish(status === 0))
  })
}

function judge(item: CaseFile, results: TurnResult[], uiSkipped: boolean) {
  const calls = results.flatMap(result => result.calls)
  const coach = calls.filter(call => call.server === server).map(call => call.tool)
  const findings = orientationFindings(item.id, results)
  for (const result of results) if (result.error) findings.push(`turn ${result.turn}: ${result.error}`)
  for (const call of calls) {
    if (call.server !== server) findings.push(`call outside the coach connection: ${call.server} ${call.tool}`)
    else if (call.failed) findings.push(`tool call not successful: ${call.tool} (${call.status})${call.reason ? ': ' + call.reason : ''}`)
  }
  for (const tool of item.tools.forbidden) if (coach.includes(tool)) findings.push(`forbidden tool called: ${tool}`)
  if (item.kind !== 'positive' && coach.length > 0) findings.push(`a negative case must call no tool, called: ${coach.join(', ')}`)
  const required = item.tools.required.filter(tool => !(uiSkipped && appOnlyTools.has(tool)))
  for (const tool of required) if (!coach.includes(tool)) findings.push(`required tool not called: ${tool}`)
  const expected = item.tools.order.map(order => order.filter(tool => !(uiSkipped && appOnlyTools.has(tool))))
  const orderExact = expected.length === 0 ? coach.length === 0 : expected.some(order => order.join(' ') === coach.join(' '))
  return { findings, orderExact, coach, expected }
}

const memory = new Map<string, string>()
const storage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => { memory.set(key, value) },
  removeItem: (key: string) => { memory.delete(key) },
}
const fetcher = withVerifiedSampleDeletion((input, init) =>
  fetch(origin + String(input), { ...init, redirect: 'error', signal: AbortSignal.timeout(60_000) }))
const samples = reviewSamples(storage, 'automated-check', fetcher)

const report: unknown[] = []
let allPassed = true
for (const item of cases) {
  const positive = item.kind === 'positive'
  const review: ReviewCase | null = positive ? {
    id: item.id, title: item.title, preparedState: '', reviewPageDe: item.reviewPageDe ?? { title: item.title, preparedState: '' },
    language: recipes[item.id].language, recipe: recipes[item.id],
  } : null
  const cwd = mkdtempSync(join(outDir, 'workdir-'))
  const results: TurnResult[] = []
  let before: unknown = null
  let after: unknown = null
  let setupError: string | undefined
  let cleanup = 'not needed'
  let cliSession = 'not created'
  let thread: string | null = null
  let uiSkipped = false
  const started = Date.now()
  try {
    let startMessage = ''
    if (review) {
      before = await samples.run('prepare', review)
      const sample = samples.stored(item.id)
      assert.ok(sample?.ready, 'no ready sample')
      const start = await requestOpenAiMcpStart({
        skillpilotId: sample.id, language: review.language, selectedCurriculum: review.recipe.curriculumId,
        client: 'chatgpt-desktop-beta', providerEligibilityConfirmed: true,
      }, { apiBase: origin })
      startMessage = start.prompt
    }
    for (const turn of item.turns) {
      if (turn.kind === 'ui') {
        uiSkipped = true
        results.push({ turn: turn.id, skipped: 'needs the visible component: ' + turn.text, calls: [], reply: '' })
        continue
      }
      const message = turn.kind === 'prepared-start' ? startMessage : turn.text
      assert.ok(message, 'empty message for turn ' + turn.id)
      if (dryRun) {
        results.push({ turn: turn.id, skipped: 'dry run: message of ' + message.length + ' characters not sent', calls: [], reply: '' })
        continue
      }
      const outcome = await codexTurn(message, thread, cwd, join(outDir, `${item.id}-${String(results.length + 1).padStart(2, '0')}-${turn.id}.jsonl`))
      thread = outcome.thread
      results.push({
        turn: turn.id, calls: outcome.calls, codeModeExecs: outcome.codeModeExecs, reply: redact(outcome.reply),
        error: outcome.error, usage: outcome.usage,
      })
      console.log(`${item.id} ${turn.id}: ${outcome.calls.map(call => call.tool + (call.failed ? '!' : '')).join(', ') || 'no tool call'}${outcome.error ? '  ERROR ' + outcome.error : ''}`)
      if (outcome.error || !thread) break
    }
    if (review) after = await samples.run('restore', review).catch(() => 'state could not be read after the case')
  } catch (error) {
    setupError = redact(error instanceof Error ? error.message : String(error))
  } finally {
    if (review && samples.stored(review.id)) {
      try {
        await samples.run('delete', review)
        cleanup = samples.stored(item.id) ? 'INCOMPLETE' : 'deleted'
      } catch { cleanup = 'INCOMPLETE' }
    }
    if (thread) cliSession = await removeCodexSession(thread, cwd) ? 'removed' : 'NOT REMOVED'
    rmSync(cwd, { recursive: true, force: true })
  }
  const verdict = judge(item, results, uiSkipped)
  // A dry run sends nothing to a model, so only its setup and cleanup can fail.
  const findings = dryRun ? [] : verdict.findings
  if (setupError) findings.unshift('setup: ' + setupError)
  if (cleanup === 'INCOMPLETE') findings.push('the sample could not be deleted')
  if (cliSession === 'NOT REMOVED') findings.push('the CLI session could not be removed')
  const passed = findings.length === 0
  allPassed &&= passed
  report.push({
    id: item.id, title: item.title, passed: dryRun ? null : passed, findings, orderAsInCaseFile: dryRun ? null : verdict.orderExact,
    called: verdict.coach, expectedOrder: verdict.expected, stateBefore: before, stateAfter: after, cleanup, cliSession,
    seconds: Math.round((Date.now() - started) / 1000), turns: results,
  })
  const outcome = dryRun ? (passed ? 'DRY RUN' : 'DRY RUN FAILED') : passed ? 'PASSED' : 'FAILED'
  console.log(`${item.id} ${outcome}${dryRun || verdict.orderExact ? '' : ' (order differs from the case file)'}  cleanup: ${cleanup}`
    + (findings.length ? '\n   ' + findings.join('\n   ') : ''))
  if (cleanup === 'INCOMPLETE') break
}
writeFileSync(join(outDir, 'report.json'), JSON.stringify({
  origin, endpoint, archiveSha256: packaged.report.archiveSha256, model: model ?? 'CLI default',
  reasoningEffort: reasoningEffort ?? 'CLI default', dryRun, finishedAt: new Date().toISOString(), cases: report,
}, null, 1) + '\n')
if (dryRun) {
  if (!allPassed) console.log('SETUP OR CLEANUP FAILED')
  console.log('DRY RUN: nothing was sent to a model')
} else console.log(allPassed ? 'ALL CASES PASSED' : 'SOME CASES FAILED')
process.exit(allPassed ? 0 : 1)
