/** Local opt-in Codex assessment turn. OAuth, session, receipts and evaluation capabilities stay in the test process. */
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { digest } from './openai_plugin_submission.mjs'
import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { bindDialogSubmissionPackage, modelResult, modelTools } from './openai_dialog_eval.mjs'
import { runCodexAssessmentTurn } from './openai_codex_journey_actor.mjs'
import { loopbackMcp } from './openai_live_journey_turn.mjs'
import { OPENAI_PLUGIN } from './lib/openai_plugin_config.mjs'

async function main() {
  const sequence = JSON.parse(readFileSync(0, 'utf8'))
  const { port, accessToken, learningSessionId, examId, learnerMessage, history, phase, archive } = sequence
  assert.ok(Number.isInteger(port) && port > 0 && port < 65536 && !process.env.CI)
  assert.ok(/^sps_[\w-]{20,256}$/.test(learningSessionId) && accessToken.length >= 20)
  assert.ok(['present', 'fail', 'retry', 'continue'].includes(phase) && learnerMessage && Array.isArray(history))
  const packaged = bindDialogSubmissionPackage(archive)
  const contract = JSON.parse(readFileSync(packaged.report.sourceBindings.contractPath, 'utf8'))
  assert.equal(digest(contract), packaged.report.sourceBindings.contractSha256)
  const version = spawnSync('codex', ['--version'], { encoding: 'utf8', timeout: 10_000 }).stdout?.trim()
  assert.match(version, /^codex-cli [\w.-]+$/)
  const mcp = loopbackMcp({ port, accessToken })
  const server = await mcp('initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'local-assessment', version: '1' } })
  assert.equal(server.serverInfo?.name, OPENAI_PLUGIN.identity)
  assert.equal(server.instructions?.trimEnd(), contract.serverInstructions.trimEnd())
  const listed = await mcp('tools/list', {})
  const ordered = tools => modelTools(tools).sort((a, b) => a.name.localeCompare(b.name))
  assert.ok(!listed.nextCursor && isDeepStrictEqual(ordered(listed.tools), ordered(contract.tools)))
  const alias = `sps_${randomBytes(32).toString('base64url')}`
  const aliases = new Map([[learningSessionId, alias]])
  const collect = value => {
    if (!value || typeof value !== 'object') return
    for (const [k,v] of Object.entries(value)) {
      if (typeof v === 'string' && /capability|receiptToken|accessToken/i.test(k) && v) {
        if (!aliases.has(v)) aliases.set(v, `local_${randomBytes(24).toString('base64url')}`)
      } else collect(v)
    }
  }
  function replace(value, reverse = false) {
    let t = JSON.stringify(value)
    for (const [secret, replacement] of aliases) t = t.replaceAll(reverse ? replacement : secret, reverse ? secret : replacement)
    if (!reverse) assert.ok(!t.includes(accessToken) && !/\beyJ[\w-]+\.[\w-]+\.[\w-]+\b/.test(t), 'Private credential in public payload')
    return JSON.parse(t)
  }
  const modes = new Set(['get_skillpilot_context', 'get_skillpilot_navigation', 'render_skillpilot_goal_visualization'])
  if (['fail','retry'].includes(phase)) modes.add('get_skillpilot_exam_evaluation')
  if (['fail', 'retry'].includes(phase)) modes.add('set_skillpilot_mastery')
  if (phase === 'continue') {
    modes.add('set_skillpilot_active_goal')
    modes.add('choose_skillpilot_completion_route')
  }
  const scores = []
  let lastTool = null
  const forward = async (name, args) => {
    lastTool = modelTools(listed.tools).some(tool => tool.name === name) ? name : 'unlisted'
    assert.ok(modes.has(name) && args?.learningSessionId === alias, 'Call outside the local assessment turn')
    if (['set_skillpilot_mastery', 'get_skillpilot_exam_evaluation'].includes(name)) assert.equal(args.goalId, examId)
    if (name === 'set_skillpilot_mastery') assert.ok(typeof args.evaluationCapability === 'string' && [...aliases.values()].includes(args.evaluationCapability))
    const result = modelResult(await mcp('tools/call', { name, arguments: replace(args, true) }))
    collect(result.structuredContent)
    if (name === 'set_skillpilot_mastery' && !result.isError) scores.push(args.earnedPoints)
    return replace(result)
  }
  const payload = { tools: modelTools(listed.tools), instructions: [packaged.instructions.skill, packaged.instructions.policy, server.instructions].join('\n\n'),
    input: [{ role: 'user', content: `Ich möchte meine vorbereitete SkillPilot-Lernsitzung fortsetzen. learningSessionId: ${alias}` }, ...history, {role: 'user', content: learnerMessage}] }
  let actual
  try { actual = await runCodexAssessmentTurn(payload, forward) }
  catch { throw new Error(`Turn ended before completion in ${phase}, last model-selected action ${lastTool ?? 'none'}`) }
  const safe = replace(actual)
  for (const line of safe.coachMessages) assert.ok(line.trim() && !/\bsps_[\w-]+|\blocal_[\w-]{20,}/.test(line), 'Capability or alias in public transcript')
  process.stdout.write(JSON.stringify({ ...safe, savedScores: scores, hostVersion: version, archiveSha256: packaged.report.archiveSha256 }))
}
main().catch(error => { console.error(error.message.startsWith('Turn ended before completion in ') ? error.message : 'Local assessment preflight or evidence assertion failed'); process.exitCode = 1 })
