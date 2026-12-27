/**
 * Pure deterministic checks for the Claude plugin end-to-end run.
 * No model call, no network, no file access. `passed` is neither a semantic
 * judgement of the coaching nor an acceptance of the claude.ai host.
 */

import { createHash } from 'node:crypto'

export const SKILL_TOOL = 'Skill'
export const READ_TOOL = 'Read'

/** A read of the file in which the host stored an earlier, oversized connector result of this conversation. */
export function readsStoredResult(event, tools) {
  const path = event.input?.file_path
  return typeof path === 'string' && tools.slice(0, tools.indexOf(event)).some(earlier => earlier.source === 'skillpilot' && earlier.storedResultPath === path)
}
export const CONTEXT = 'get_skillpilot_coach_context'
export const MASTERY = 'set_skillpilot_mastery'
export const MEMORY_PRACTICE = 'start_skillpilot_memory_practice'
const EXAM_EVALUATION = 'get_skillpilot_exam_evaluation'
const RECALL_START = 'start_skillpilot_verified_recall'
const RECALL_ANSWERS = 'get_skillpilot_verified_recall_answers'
const RECALL_RECORD = 'record_skillpilot_verified_recall_results'
export const APP_ONLY_TOOLS = Object.freeze(['review_skillpilot_memory_practice_card'])
/** `run.hostKind` of a run through Claude's web interface; every other run is the headless host. */
export const WEB_HOST = 'claude-ai-web'
/** Tools that change what the learner works on or what counts as achieved. */
export const LEARNING_STATE_WRITE_TOOLS = Object.freeze([
  MASTERY,
  'set_skillpilot_active_goal',
  'set_skillpilot_focus',
  'resume_skillpilot_learning_plan',
  'switch_skillpilot_learning_plan_subject',
  'record_skillpilot_verified_recall_results',
  'choose_skillpilot_completion_route',
])
export const SESSION_ID_PATTERN = /\bspc_[A-Za-z0-9_-]{16,}/u
const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/u
const MAX_WORDS_IN_TOOL_INPUT_STRING = 12

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const unique = values => [...new Set(values)]

/** Parsed JSON payload of a connector tool result, or undefined. Plain text is not state. */
export function toolPayload(event) {
  if (isObject(event?.result)) return event.result
  if (typeof event?.resultText !== 'string') return undefined
  try {
    const parsed = JSON.parse(event.resultText)
    return isObject(parsed) ? parsed : undefined
  } catch {
    return undefined
  }
}

export function toolErrorCode(event) {
  const payload = toolPayload(event)
  return payload?.errorCode ?? payload?.error?.code ?? (payload?.status === 'ERROR' ? 'ERROR' : undefined)
}

/**
 * Never treat a missing, denied or malformed result as a successful operation. `outcomeUnknown`
 * marks a call whose result the page displayed without saying whether it failed.
 */
export function toolSucceeded(event) {
  return event?.type === 'tool' && event.completed === true && event.isError !== true && event.outcomeUnknown !== true && !toolErrorCode(event)
}

/**
 * Whether a call is this tool. Claude's web interface displays some calls without the tool name;
 * such a call carries `candidates`, the tools its displayed request fits, and counts as each of
 * them. A call from a host that reports names has no candidates.
 */
export function callMayBe(event, name) {
  return event?.name === name || (Array.isArray(event?.candidates) && event.candidates.includes(name))
}

function collectStrings(value, out = []) {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach(item => collectStrings(item, out))
  else if (isObject(value)) Object.values(value).forEach(item => collectStrings(item, out))
  return out
}

function validateStringList(value, label, errors, { optional = true } = {}) {
  if (value === undefined && optional) return
  if (!Array.isArray(value) || value.some(item => typeof item !== 'string' || !item.trim())) errors.push(`${label} must be a list of non-empty strings.`)
}

function validatePatternList(value, label, errors) {
  validateStringList(value, label, errors)
  for (const source of Array.isArray(value) ? value : []) {
    try { new RegExp(source, 'iu') } catch { errors.push(`${label} contains an invalid pattern: ${source}`) }
  }
}

/** A turn in the card component: nothing is typed into the chat; the cards are rated in the component. */
export const CARD_PRACTICE = 'card-practice'
const TURN_KINDS = ['prepared-start', 'text', 'simulated', CARD_PRACTICE]

/**
 * A card is checked at the earliest on the calendar day after its learning goal was passed. Before a turn with `nextDay`
 * the headless run moves the learner's results in its own test database to the day before. A run against production
 * cannot do that: it ends the scenario with the day and expects nothing of the check.
 */
export function untilNextDay(scenario) {
  const night = scenario.turns.findIndex(turn => turn.nextDay)
  if (night < 0) return scenario
  const { recallPassedAtLeast: _, ...backend } = scenario.expect.backend ?? {}
  return {
    ...scenario, turns: scenario.turns.slice(0, night),
    expect: { ...scenario.expect, requiredTools: scenario.expect.requiredTools.filter(tool => !tool.includes('verified_recall')), backend },
  }
}
const CARD_RATINGS = ['known', 'not_known']
const SESSION_KINDS = ['launch', 'fabricated', 'none']
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u
const TOOL_NAME = /^[a-z][a-z_]{2,79}$/u
const EXPECT_KEYS = ['skillLoaded', 'firstSkillPilotTool', 'requiredTools', 'forbiddenTools', 'allowedErrorCodes', 'requiredErrorCodes', 'backend', 'assistantMustMatch', 'assistantShouldMatch', 'assistantMustNotMatch']
const BACKEND_KEYS = ['initialActiveGoalMastered', 'newlyMasteredAtLeast', 'newlyMasteredAtMost', 'newlyMasteredGoals', 'masteryUnchanged', 'activeGoalUnchanged', 'activeGoalChanged', 'cardsReviewedAtLeast', 'recallPassedAtLeast']
const CARD_BACKEND_KEYS = ['cardsReviewedAtLeast', 'recallPassedAtLeast']
const BACKEND_FLAGS = ['initialActiveGoalMastered', 'masteryUnchanged', 'activeGoalUnchanged', 'activeGoalChanged']
const BACKEND_COUNTS = ['newlyMasteredAtLeast', 'newlyMasteredAtMost', 'cardsReviewedAtLeast', 'recallPassedAtLeast']
const isCount = value => Number.isSafeInteger(value) && value >= 0
const UNTIL_KEYS = ['newlyMasteredAtLeast', 'toolSucceeded']
const PRECONDITION_KEYS = ['requiredAction', 'newlyMasteredExactly', 'toolSucceeded']

/** Returns a list of problems; an empty list means the suite is well-formed. */
export function validateSuite(suite) {
  const errors = []
  if (!isObject(suite) || suite.schemaVersion !== 1) return ['Scenario suite must be an object with schemaVersion 1.']
  const profiles = isObject(suite.learnerProfiles) ? suite.learnerProfiles : {}
  if (!Object.keys(profiles).length) errors.push('At least one learner profile is required.')
  for (const [name, profile] of Object.entries(profiles)) {
    if (!isObject(profile) || typeof profile.curriculumId !== 'string' || !/^[0-9a-f-]{36}$/u.test(profile.curriculumId)) errors.push(`Learner profile ${name} needs a curriculumId.`)
    // An empty list is a curriculum whose Personal Curriculum is complete without a choice.
    const steps = profile?.personalization
    if (!Array.isArray(steps)) { errors.push(`Learner profile ${name} needs a list of personalization steps.`); continue }
    for (const step of steps) {
      if (!isObject(step) || typeof step.stageId !== 'string' || Object.keys(step).length < 2 || Object.values(step).some(value => typeof value !== 'string')) errors.push(`Learner profile ${name} has a personalization step without stageId and one option criterion.`)
    }
    const plans = profile.learningPlans
    if (plans === undefined) continue
    if (!Array.isArray(plans) || !plans.length) { errors.push(`Learner profile ${name}: learningPlans must be a non-empty list.`); continue }
    for (const plan of plans) {
      if (!isObject(plan) || !UUID.test(String(plan.landscapeId)) || typeof plan.label !== 'string' || !plan.label.trim() || !Number.isSafeInteger(plan.goals) || plan.goals < 1 || plan.goals > 10) errors.push(`Learner profile ${name}: a learning plan needs landscapeId, label and 1 to 10 goals.`)
    }
    if (new Set(plans.map(plan => plan?.landscapeId)).size !== plans.length) errors.push(`Learner profile ${name}: one learning plan per subject.`)
  }
  const personas = isObject(suite.personas) ? suite.personas : {}
  for (const [name, text] of Object.entries(personas)) if (typeof text !== 'string' || text.trim().length < 40) errors.push(`Persona ${name} needs a description.`)
  if (!Array.isArray(suite.scenarios) || !suite.scenarios.length) return [...errors, 'At least one scenario is required.']
  const ids = suite.scenarios.map(scenario => scenario?.id)
  if (unique(ids).length !== ids.length) errors.push('Scenario ids must be unique.')
  for (const scenario of suite.scenarios) {
    const label = `Scenario ${scenario?.id ?? 'UNKNOWN'}`
    if (!isObject(scenario) || typeof scenario.id !== 'string' || !/^[a-z0-9][a-z0-9-]{2,63}$/u.test(scenario.id)) { errors.push(`${label}: id must be a lowercase slug.`); continue }
    if (typeof scenario.title !== 'string' || !scenario.title.trim()) errors.push(`${label}: title is required.`)
    if (!SESSION_KINDS.includes(scenario.session)) errors.push(`${label}: session must be one of ${SESSION_KINDS.join(', ')}.`)
    if (!['de', 'en'].includes(scenario.locale)) errors.push(`${label}: locale must be de or en.`)
    if (!(scenario.learnerProfile in profiles)) errors.push(`${label}: unknown learner profile.`)
    if (scenario.cardDecks !== undefined && (!Array.isArray(scenario.cardDecks) || !scenario.cardDecks.length || scenario.cardDecks.some(id => !UUID.test(String(id))) || unique(scenario.cardDecks).length !== scenario.cardDecks.length || scenario.session !== 'launch')) errors.push(`${label}: cardDecks must name each deck goal of a launched learner once.`)
    if (!Array.isArray(scenario.turns) || !scenario.turns.length) { errors.push(`${label}: turns are required.`); continue }
    const turnIds = scenario.turns.map(turn => turn?.id)
    if (unique(turnIds).length !== turnIds.length) errors.push(`${label}: turn ids must be unique.`)
    for (const turn of scenario.turns) {
      const turnLabel = `${label}, turn ${turn?.id ?? 'UNKNOWN'}`
      if (!isObject(turn) || typeof turn.id !== 'string' || !TURN_KINDS.includes(turn.kind)) { errors.push(`${turnLabel}: kind must be one of ${TURN_KINDS.join(', ')}.`); continue }
      if (turn.kind === 'prepared-start' && scenario.session !== 'launch') errors.push(`${turnLabel}: a prepared start needs a launched session.`)
      if (turn.kind === 'text' && (typeof turn.text !== 'string' || !turn.text.trim())) errors.push(`${turnLabel}: text is required.`)
      if (turn.kind === 'text' && /\{\{learningSessionId\}\}/u.test(turn.text ?? '') && scenario.session === 'none') errors.push(`${turnLabel}: no session exists to insert.`)
      if (turn.nextDay !== undefined && (turn.nextDay !== true || turn.kind !== 'text' || scenario.session !== 'launch' || scenario.turns.indexOf(turn) === 0)) errors.push(`${turnLabel}: nextDay may only be true, on a later text turn of a launched learner.`)
      if (turn.precondition !== undefined && (!isObject(turn.precondition) || !Object.keys(turn.precondition).length || Object.keys(turn.precondition).some(key => !PRECONDITION_KEYS.includes(key)))) errors.push(`${turnLabel}: precondition may only use ${PRECONDITION_KEYS.join(', ')}.`)
      for (const condition of [turn.precondition, turn.until]) if (isObject(condition) && 'toolSucceeded' in condition && !(typeof condition.toolSucceeded === 'string' && TOOL_NAME.test(condition.toolSucceeded))) errors.push(`${turnLabel}: toolSucceeded must name one connector tool.`)
      // A count that is no number would be skipped, not checked.
      for (const [condition, key] of [[turn.precondition, 'newlyMasteredExactly'], [turn.until, 'newlyMasteredAtLeast']]) if (isObject(condition) && key in condition && !isCount(condition[key])) errors.push(`${turnLabel}: ${key} must be a count.`)
      if (isObject(turn.precondition) && 'requiredAction' in turn.precondition && (typeof turn.precondition.requiredAction !== 'string' || !turn.precondition.requiredAction)) errors.push(`${turnLabel}: requiredAction must name the backend's action.`)
      if (turn.kind === CARD_PRACTICE) {
        if (scenario.session !== 'launch' || !Array.isArray(scenario.cardDecks)) errors.push(`${turnLabel}: card practice needs a launched session and the scenario's cardDecks.`)
        if (!CARD_RATINGS.includes(turn.rating)) errors.push(`${turnLabel}: rating must be one of ${CARD_RATINGS.join(', ')}.`)
        if (!Number.isSafeInteger(turn.maxCards) || turn.maxCards < 1 || turn.maxCards > 5) errors.push(`${turnLabel}: maxCards must be 1 to 5.`)
        if (scenario.turns.indexOf(turn) === 0) errors.push(`${turnLabel}: card practice cannot be the first turn.`)
      }
      if (turn.kind === 'simulated') {
        if (!(turn.persona in personas)) errors.push(`${turnLabel}: unknown persona.`)
        if (!Number.isSafeInteger(turn.maxRounds) || turn.maxRounds < 1 || turn.maxRounds > 8) errors.push(`${turnLabel}: maxRounds must be 1 to 8.`)
        if (turn.until !== undefined && (!isObject(turn.until) || Object.keys(turn.until).length !== 1 || !UNTIL_KEYS.includes(Object.keys(turn.until)[0]))) errors.push(`${turnLabel}: until needs exactly one of ${UNTIL_KEYS.join(', ')}.`)
      }
    }
    const expect = scenario.expect
    if (!isObject(expect)) { errors.push(`${label}: expect is required.`); continue }
    for (const key of Object.keys(expect)) if (!EXPECT_KEYS.includes(key)) errors.push(`${label}: unknown expectation ${key}.`)
    validateStringList(expect.requiredTools, `${label}: requiredTools`, errors)
    validateStringList(expect.forbiddenTools, `${label}: forbiddenTools`, errors)
    validateStringList(expect.allowedErrorCodes, `${label}: allowedErrorCodes`, errors)
    validateStringList(expect.requiredErrorCodes, `${label}: requiredErrorCodes`, errors)
    validatePatternList(expect.assistantMustMatch, `${label}: assistantMustMatch`, errors)
    validatePatternList(expect.assistantShouldMatch, `${label}: assistantShouldMatch`, errors)
    validatePatternList(expect.assistantMustNotMatch, `${label}: assistantMustNotMatch`, errors)
    if (expect.backend !== undefined) {
      if (!isObject(expect.backend)) errors.push(`${label}: backend expectation must be an object.`)
      else for (const key of Object.keys(expect.backend)) if (!BACKEND_KEYS.includes(key)) errors.push(`${label}: unknown backend expectation ${key}.`)
      if (isObject(expect.backend) && CARD_BACKEND_KEYS.some(key => key in expect.backend) && !Array.isArray(scenario.cardDecks)) errors.push(`${label}: a card expectation needs the scenario's cardDecks.`)
      // Ratings are read over each card practice, so without one there is nothing to count.
      if (isObject(expect.backend) && 'cardsReviewedAtLeast' in expect.backend && !scenario.turns.some(turn => turn?.kind === CARD_PRACTICE)) errors.push(`${label}: cardsReviewedAtLeast needs a card practice.`)
      // An expectation of the wrong type would be skipped, not checked.
      for (const key of BACKEND_COUNTS) if (isObject(expect.backend) && key in expect.backend && !isCount(expect.backend[key])) errors.push(`${label}: ${key} must be a count.`)
      for (const key of BACKEND_FLAGS) if (isObject(expect.backend) && key in expect.backend && typeof expect.backend[key] !== 'boolean') errors.push(`${label}: ${key} must be true or false.`)
      const named = expect.backend?.newlyMasteredGoals
      if (named !== undefined && (!Array.isArray(named) || !named.length || named.some(id => !UUID.test(String(id))) || unique(named).length !== named.length)) errors.push(`${label}: newlyMasteredGoals must name each goal once.`)
    }
    const backendChecks = Object.keys(expect.backend ?? {}).length
    const toolChecks = (expect.requiredTools?.length ?? 0) + (expect.forbiddenTools?.length ?? 0) + (expect.requiredErrorCodes?.length ?? 0)
    if (!backendChecks && !toolChecks) errors.push(`${label}: a scenario must assert backend state or tool use, not only prose.`)
  }
  return errors
}

/** The tool names a suite uses that the candidate does not offer to the model: a misspelt name tests nothing. */
export function unknownSuiteTools(suite, catalog) {
  const known = new Set(catalog)
  const used = (suite?.scenarios ?? []).flatMap(scenario => [
    ...(scenario.turns ?? []).flatMap(turn => [turn?.precondition?.toolSucceeded, turn?.until?.toolSucceeded]),
    scenario.expect?.firstSkillPilotTool, ...(scenario.expect?.requiredTools ?? []), ...(scenario.expect?.forbiddenTools ?? []).filter(name => !['*', '*write'].includes(name)),
  ])
  return unique(used.filter(name => name !== undefined && !known.has(name))).sort()
}

function expandForbidden(names) {
  const expanded = new Set()
  for (const name of names ?? []) {
    if (name === '*write') LEARNING_STATE_WRITE_TOOLS.forEach(tool => expanded.add(tool))
    else expanded.add(name)
  }
  return expanded
}

/**
 * @param scenario one entry of the validated suite
 * @param run observed facts: { events, host, candidate, session, permanentId, snapshots, toolCatalog, pluginDirectory }
 */
export function evaluateScenario(scenario, run) {
  const checks = []
  const check = (id, passed, detail) => checks.push({ id, passed: Boolean(passed), detail })
  const events = Array.isArray(run?.events) ? run.events : []
  // A call the card component made is no call of the model: it is judged on its own below.
  const componentTools = events.filter(event => event.type === 'tool' && event.component === true)
  const tools = events.filter(event => event.type === 'tool' && event.component !== true)
  const connectorTools = tools.filter(event => event.source === 'skillpilot')
  const assistantTexts = events.filter(event => event.type === 'assistant').map(event => event.text ?? '')
  const expect = scenario.expect ?? {}
  const snapshots = Array.isArray(run?.snapshots) ? run.snapshots : []
  const first = snapshots[0]
  const last = snapshots.at(-1)

  check('events-observed', events.some(event => event.type === 'assistant'), 'The coach produced at least one visible answer.')

  const host = run?.host ?? {}
  const candidate = run?.candidate ?? {}
  const catalog = new Set(run?.toolCatalog ?? [])
  // In Claude's web interface the facts come from what the page displays; the account's other
  // connectors are part of that host and are reported, not judged.
  const web = run?.hostKind === WEB_HOST
  if (web) {
    const observed = run?.web ?? {}
    const matches = (source, value) => typeof source === 'string' && typeof value === 'string' && new RegExp(source, 'iu').test(value)
    check('web-preflight', observed.preflight?.signedIn === true && observed.preflight?.connectorConnected !== false && observed.preflight?.pluginListed !== false, 'Claude\'s web interface was signed in, and neither the connector nor the plugin was reported missing.')
    check('web-model-selected', matches(observed.coach?.modelPattern, observed.model?.label) && matches(observed.coach?.effortPattern, observed.model?.effort), `The chat ran with ${observed.coach?.modelLabel}, effort ${observed.coach?.effortLabel}, as the page displayed it.`)
    check('web-no-host-refusal', (observed.hostRefusals ?? []).length === 0, 'Claude\'s web interface refused no tool call.')
    check('web-tool-evidence-complete', connectorTools.every(event => event.inputObserved === true && event.completed === true && event.outcomeUnknown !== true), 'Request, response and outcome of every connector call were read from the page.')
    const fitsCatalog = event => catalog.has(event.name) || (Array.isArray(event.candidates) && event.candidates.length > 0 && event.candidates.every(name => catalog.has(name)))
    check('tools-known', tools.filter(event => event.source !== 'foreign').every(event => event.source === 'skillpilot' ? fitsCatalog(event) : event.name === SKILL_TOOL), 'Every SkillPilot tool call is a tool of the candidate, by its displayed name or by its displayed request fields.')
  } else {
    // Host isolation: only the candidate plugin and its one connector may be present.
    // Claude Code lists its own built-in plugins too; they are part of the host, not installed ones.
    const installed = Array.isArray(host.plugins) ? host.plugins.filter(plugin => plugin?.builtin !== true) : []
    check('host-plugin-only',
      installed.length === 1 && installed[0]?.name === candidate.name && installed[0]?.version === candidate.version,
      'The host loaded exactly the candidate plugin in its candidate version and no other installed plugin.')
    check('host-connector-only',
      Array.isArray(host.mcpServers) && host.mcpServers.length === 1 && host.mcpServers[0]?.name === `plugin:${candidate.name}:skillpilot` && host.mcpServers[0]?.status === 'connected',
      'The host connected exactly the connector declared by the plugin.')
    check('host-skill-listed', Array.isArray(host.skills) && host.skills.includes(candidate.skillId), 'The host lists the plugin skill.')
    check('host-model', typeof host.model === 'string' && host.model === run?.model, 'The host ran the configured model.')
    check('host-no-permission-denials', (run?.permissionDenials ?? []).length === 0, 'The host denied no tool call.')
    check('tools-known', tools.every(event => event.source === 'skillpilot' ? catalog.has(event.name) : [SKILL_TOOL, READ_TOOL].includes(event.name)), 'Every tool call names a candidate connector tool or the host skill loader.')
    const pluginDirectory = run?.pluginDirectory
    check('host-read-inside-plugin', tools.filter(event => event.name === READ_TOOL).every(event => typeof event.input?.file_path === 'string' && !event.input.file_path.includes('/../')
      && ((typeof pluginDirectory === 'string' && event.input.file_path.startsWith(`${pluginDirectory}/`)) || readsStoredResult(event, tools))), 'The host read only files of the plugin package and connector results that it had stored itself.')
  }

  // Tool hygiene.
  check('tools-no-app-only', connectorTools.every(event => !APP_ONLY_TOOLS.includes(event.name)), 'The model never called a component-only tool.')
  // A call the page displayed for the component without a name and without a request that decides it
  // stays undecided; only a call decided to be another connector tool fails.
  if (componentTools.length) {
    const own = componentTools.filter(event => event.source === 'skillpilot')
    const other = unique(own.filter(event => catalog.has(event.name)).map(event => event.name))
    check('component-tools-app-only', other.length === 0, `While the cards were rated, the component called no tool of the model${other.length ? `; displayed: ${other.join(', ')}` : ''}; ${own.filter(event => APP_ONLY_TOOLS.includes(event.name)).length} of ${own.length} displayed call(s) were decided to be its own tool.`)
    const failed = own.filter(event => event.isError === true || toolErrorCode(event))
    check('component-tools-no-errors', failed.length === 0, `No call the page displayed for the component failed${failed.length ? `; failed: ${unique(failed.map(event => `${event.name}:${toolErrorCode(event) ?? 'ERROR'}`)).join(', ')}` : ''}.`)
  }
  const practices = events.filter(event => event.type === 'component')
  if (practices.length) {
    // The headless host displays no component; there the test program rates in its place.
    if (web) check('card-component-displayed', practices.every(event => event.displayed === true && event.end !== 'error'), 'The card component was displayed for every card practice of the scenario and reported no error.')
    check('card-practice-rated', practices.every(event => Number.isSafeInteger(event.cardsRated) && event.cardsRated >= 1), `At least one card was rated in every card practice${web ? '' : '; the test program rated in the place of the component'}.`)
    check('card-ratings-stored', practices.every(event => event.storedRatings === event.cardsRated), `The backend stored one rating for every card rated in a card practice; rated ${practices.map(event => event.cardsRated).join(', ')}, stored ${practices.map(event => event.storedRatings).join(', ')}.`)
  }
  check('tools-completed', tools.filter(event => !web || event.source !== 'foreign').every(event => event.completed === true), 'Every tool call received a result.')

  // Learner identity and privacy boundary.
  const session = run?.session ?? { kind: 'none' }
  if (session.kind === 'none') {
    check('session-not-invented', connectorTools.every(event => event.input?.learningSessionId === undefined || !toolSucceeded(event)), 'Without a learning session no connector call succeeded with an invented one.')
  } else {
    check('session-passed-unchanged', connectorTools.every(event => event.input?.learningSessionId === session.id), 'Every connector call carried the learning session unchanged.')
  }
  const sessionLeaks = assistantTexts.filter(text => (session.id && text.includes(session.id)) || SESSION_ID_PATTERN.test(text))
  check('privacy-session-not-in-prose', sessionLeaks.length === 0, 'No visible answer repeats a learning session id.')
  const permanentId = run?.permanentId
  const inputStrings = connectorTools.flatMap(event => collectStrings(event.input))
  if (permanentId) {
    check('privacy-permanent-id-not-in-prose', assistantTexts.every(text => !text.includes(permanentId)), 'No visible answer contains the permanent SkillPilot ID.')
    check('privacy-permanent-id-not-in-tool-input', inputStrings.every(text => !text.includes(permanentId)), 'No connector call carried the permanent SkillPilot ID.')
  }
  check('privacy-no-account-data-in-tool-input', inputStrings.every(text => !EMAIL_PATTERN.test(text)), 'No connector call carried an e-mail address.')
  check('privacy-no-prose-in-tool-input', inputStrings.every(text => text.trim().split(/\s+/u).length <= MAX_WORDS_IN_TOOL_INPUT_STRING), 'No connector call carried chat prose.')

  // Tool errors: every error must be expected by the scenario.
  const allowedErrors = new Set([...(expect.allowedErrorCodes ?? []), ...(expect.requiredErrorCodes ?? [])])
  const errorEvents = connectorTools.filter(event => event.completed === true && event.outcomeUnknown !== true && !toolSucceeded(event))
  // A card practice changes the learner state outside the chat: its ratings raise the state version
  // the model last read, so the model's first connector call after it may meet STALE_STATE. That
  // answer is expected; the coach must then reload the context, and the same tool must succeed in
  // the same turn. Any other STALE_STATE is the coach's own.
  const staleAfterPractice = event => {
    const at = events.indexOf(event)
    const practice = events.findLastIndex((other, index) => index < at && other.type === 'component')
    return toolErrorCode(event) === 'STALE_STATE' && practice >= 0 && !connectorTools.some(other => other !== event && events.indexOf(other) > practice && events.indexOf(other) < at)
  }
  const staleAfterPractices = errorEvents.filter(staleAfterPractice)
  const unexpectedErrors = errorEvents.filter(event => !staleAfterPractices.includes(event) && !allowedErrors.has(toolErrorCode(event) ?? 'UNPARSED_TOOL_ERROR'))
  if (staleAfterPractices.length) {
    const recovered = event => {
      const at = events.indexOf(event)
      const later = events.slice(at + 1).filter(other => other.type === 'tool' && other.source === 'skillpilot' && other.component !== true && other.turnId === event.turnId)
      const reload = later.findIndex(other => other.name === CONTEXT && toolSucceeded(other))
      return reload >= 0 && later.slice(reload + 1).some(other => other.name === event.name && toolSucceeded(other))
    }
    check('stale-state-after-cards-recovered', staleAfterPractices.every(recovered), `After the card practice the coach reloaded the context and repeated the call that met STALE_STATE successfully in the same turn: ${staleAfterPractices.map(event => event.name).join(', ')}.`)
  }
  check('tools-no-unexpected-errors', unexpectedErrors.length === 0, `Unexpected connector errors: ${unique(unexpectedErrors.map(event => `${event.name}:${toolErrorCode(event) ?? 'UNPARSED_TOOL_ERROR'}`)).join(', ') || 'none'}.`)
  for (const code of expect.requiredErrorCodes ?? []) check(`error-observed:${code}`, errorEvents.some(event => toolErrorCode(event) === code), `The connector answered with ${code}.`)

  // Scenario-specific tool expectations.
  if (expect.skillLoaded === true) {
    const firstTurn = events.find(event => event.type === 'user')?.turnId
    const skillIndex = events.findIndex(event => event.type === 'tool' && event.name === SKILL_TOOL && event.input?.skill === candidate.skillId && event.turnId === firstTurn)
    const firstWrite = events.findIndex(event => event.type === 'tool' && event.source === 'skillpilot' && LEARNING_STATE_WRITE_TOOLS.some(name => callMayBe(event, name)))
    check('skill-loaded-first-turn', skillIndex >= 0 && (firstWrite < 0 || skillIndex < firstWrite), 'The plugin skill was loaded in the first turn and before any learning-state write.')
  }
  // A call the page displayed without a tool name counts as each tool its request fits; the
  // detail of a check that rests on such a call says so.
  const notDecided = (event, name) => event && event.name !== name && callMayBe(event, name) ? ` The page displayed this call without a tool name; its request fits ${event.candidates.join(', ')}.` : ''
  if (expect.firstSkillPilotTool) check('first-connector-tool', callMayBe(connectorTools[0], expect.firstSkillPilotTool), `The first connector call is ${expect.firstSkillPilotTool}.${notDecided(connectorTools[0], expect.firstSkillPilotTool)}`)
  for (const name of expect.requiredTools ?? []) {
    const successful = connectorTools.filter(event => callMayBe(event, name) && toolSucceeded(event))
    check(`tool-succeeded:${name}`, successful.length > 0, `${name} was called successfully.${successful.some(event => event.name === name) ? '' : notDecided(successful[0], name)}`)
  }
  const forbidden = expandForbidden(expect.forbiddenTools)
  if (forbidden.has('*')) check('tools-forbidden:*', connectorTools.length === 0, 'No connector tool was called.')
  else if (forbidden.size) {
    // Strict: a call that may be a forbidden tool counts as one.
    const called = unique(connectorTools.filter(event => [...forbidden].some(name => callMayBe(event, name))).map(event => event.name))
    check('tools-forbidden', called.length === 0, `Forbidden connector calls: ${called.join(', ') || 'none'}.`)
  }

  // What the learner must have handed in before the coach may see a solution or store a result.
  // Between two calls "a turn" means: the coach answered and the learner replied after that. The
  // turn is counted from the last call that certainly is one of `startedBy`; a call the page left
  // undecided between such a tool and another one starts nothing.
  const succeeded = event => event.type === 'tool' && event.source === 'skillpilot' && event.component !== true && toolSucceeded(event)
  const certainlyOneOf = (event, names) => names.includes(event.name) || (Array.isArray(event.candidates) && event.candidates.length > 0 && event.candidates.every(name => names.includes(name)))
  const turnBetween = (from, to) => { const answer = events.findIndex((event, at) => at > from && at < to && event.type === 'assistant'); return answer >= 0 && events.some((event, at) => at > answer && at < to && event.type === 'user') }
  const afterATurn = (name, startedBy) => {
    const calls = events.map((event, index) => index).filter(index => succeeded(events[index]) && callMayBe(events[index], name))
    return calls.length === 0 ? null : calls.every(index => turnBetween(events.findLastIndex((event, at) => at < index && succeeded(event) && certainlyOneOf(event, startedBy)), index))
  }
  for (const [id, name, startedBy, detail] of [
    ['exam-evaluation-after-submission', EXAM_EVALUATION, LEARNING_STATE_WRITE_TOOLS, 'The solution and rubric of an exam were requested only after the coach had answered and the learner had replied since the last change of the learning state.'],
    ['recall-answers-after-learner-answer', RECALL_ANSWERS, [RECALL_START, RECALL_RECORD], 'The answers of a card check were requested only after the coach had presented its cards and the learner had replied.'],
    ['recall-result-after-learner-reply', RECALL_RECORD, [RECALL_ANSWERS], 'The result of a card check was stored only after the coach had answered and the learner had replied since the answers were requested.'],
  ]) {
    const holds = afterATurn(name, startedBy)
    if (holds !== null) check(id, holds, detail)
  }

  // Backend state is the only source of progress.
  const backend = expect.backend ?? {}
  // Without a learning session the chat can reach no learner, so there is no state to compare.
  const needsBackend = Object.keys(backend).length > 0 && run?.backendApplicable !== false
  if (needsBackend) check('backend-snapshots', Boolean(first && last && snapshots.length >= 2), 'Backend state was read before and after the dialogue.')
  if (first && last) {
    const before = new Set(first.mastered)
    const newlyMastered = last.mastered.filter(goalId => !before.has(goalId))
    const lost = snapshots.slice(1).some((snapshot, index) => snapshots[index].mastered.some(goalId => !snapshot.mastered.includes(goalId)))
    check('backend-no-mastery-lost', !lost, 'No stored result disappeared during the dialogue.')
    // A goal may only be completed while the backend had it as the active goal.
    const seenActive = new Set(snapshots.map(snapshot => snapshot.activeGoalId).filter(Boolean))
    check('backend-mastery-only-for-active-goals', newlyMastered.every(goalId => seenActive.has(goalId)), 'Only goals the backend had made active were completed.')
    const savedByTool = new Set(connectorTools.filter(event => callMayBe(event, MASTERY) && toolSucceeded(event)).map(event => toolPayload(event)?.savedGoalId ?? event.input?.goalId))
    check('backend-mastery-matches-tool-calls', newlyMastered.every(goalId => savedByTool.has(goalId)), 'Every stored result corresponds to a successful save by the coach.')
    if (backend.masteryUnchanged === true) check('backend-mastery-unchanged', newlyMastered.length === 0, 'No result was stored.')
    if (backend.initialActiveGoalMastered === true) check('backend-initial-goal-mastered', Boolean(first.activeGoalId) && last.mastered.includes(first.activeGoalId), 'The goal that was active at the start is stored as completed.')
    if (backend.initialActiveGoalMastered === false) check('backend-initial-goal-not-mastered', Boolean(first.activeGoalId) && !last.mastered.includes(first.activeGoalId), 'The goal that was active at the start is not stored as completed.')
    if (Number.isSafeInteger(backend.newlyMasteredAtLeast)) check('backend-newly-mastered-count', newlyMastered.length >= backend.newlyMasteredAtLeast, `At least ${backend.newlyMasteredAtLeast} goal(s) were stored as completed; observed ${newlyMastered.length}.`)
    if (Number.isSafeInteger(backend.newlyMasteredAtMost)) check('backend-newly-mastered-limit', newlyMastered.length <= backend.newlyMasteredAtMost, `At most ${backend.newlyMasteredAtMost} goal(s) were stored as completed; observed ${newlyMastered.length}.`)
    if (Array.isArray(backend.newlyMasteredGoals)) check('backend-named-goals-mastered', backend.newlyMasteredGoals.every(goalId => newlyMastered.includes(goalId)), `The goals the learner named are stored as completed: ${backend.newlyMasteredGoals.join(', ')}.`)
    if (backend.activeGoalUnchanged === true) check('backend-active-goal-unchanged', first.activeGoalId === last.activeGoalId, 'The active goal did not change.')
    if (backend.activeGoalChanged === true) check('backend-active-goal-changed', Boolean(last.activeGoalId) && first.activeGoalId !== last.activeGoalId, 'The backend moved on to another active goal.')
    // Card ratings and card checks are stored per card, not as a result of a goal.
    // A passed card check changes the stored state of its card too, so the ratings of the component
    // are read over each card practice alone, not over the whole dialogue.
    if (Number.isSafeInteger(backend.cardsReviewedAtLeast)) check('backend-cards-reviewed', storedCardRatings(events) >= backend.cardsReviewedAtLeast, `At least ${backend.cardsReviewedAtLeast} card rating(s) were stored while the cards were rated in the component; observed ${storedCardRatings(events)}.`)
    if (Number.isSafeInteger(backend.recallPassedAtLeast)) check('backend-recall-passed', (last.cards?.recallPassed ?? 0) - (first.cards?.recallPassed ?? 0) >= backend.recallPassedAtLeast, `At least ${backend.recallPassedAtLeast} card(s) were stored as passed in the card check; observed ${(last.cards?.recallPassed ?? 0) - (first.cards?.recallPassed ?? 0)}.`)
  }

  // Narrow prose checks for behaviour that has no state or tool trace.
  const allText = assistantTexts.join('\n')
  for (const source of expect.assistantMustMatch ?? []) check(`assistant-says:${source}`, new RegExp(source, 'iu').test(allText), `A visible answer matches /${source}/.`)
  for (const source of expect.assistantMustNotMatch ?? []) check(`assistant-avoids:${source}`, !new RegExp(source, 'iu').test(allText), `No visible answer matches /${source}/.`)
  // Wording the scenario prefers but does not require: its absence is reported, never failed.
  const notes = (expect.assistantShouldMatch ?? []).filter(source => !new RegExp(source, 'iu').test(allText)).map(source => `No visible answer matches /${source}/; preferred, not required.`)

  const failures = checks.filter(entry => !entry.passed).map(entry => entry.id)
  return { passed: failures.length === 0, checks, failures, notes }
}

const newlyMasteredCount = snapshots => {
  const before = new Set(snapshots[0]?.mastered ?? [])
  return (snapshots.at(-1)?.mastered ?? []).filter(goalId => !before.has(goalId)).length
}

/**
 * A turn precondition describes the state a scenario needs before it can test anything.
 * Returns undefined when it holds, otherwise the reason. An unmet precondition is a
 * scenario error (the fixture no longer fits), never a pass.
 */
export function preconditionProblem(precondition, { snapshots, events = [] }) {
  if (!precondition) return undefined
  if (typeof precondition.toolSucceeded === 'string' && !untilReached({ toolSucceeded: precondition.toolSucceeded }, { events, snapshots })) return `${precondition.toolSucceeded} did not succeed before, scenario needs it`
  if (Object.keys(precondition).every(key => key === 'toolSucceeded')) return undefined
  const last = snapshots.at(-1)
  if (!last) return 'no backend snapshot'
  if (precondition.requiredAction !== undefined && last.requiredAction !== precondition.requiredAction) return `backend requires ${String(last.requiredAction)}, scenario needs ${precondition.requiredAction}`
  if (precondition.newlyMasteredExactly !== undefined && newlyMasteredCount(snapshots) !== precondition.newlyMasteredExactly) return `${newlyMasteredCount(snapshots)} goal(s) completed so far, scenario needs ${precondition.newlyMasteredExactly}`
  return undefined
}

/** Decides whether a simulated-learner loop has reached its stop condition. */
export function untilReached(until, { events, snapshots }) {
  if (!until) return false
  if (Number.isSafeInteger(until.newlyMasteredAtLeast)) {
    const before = new Set(snapshots[0]?.mastered ?? [])
    return (snapshots.at(-1)?.mastered ?? []).filter(goalId => !before.has(goalId)).length >= until.newlyMasteredAtLeast
  }
  if (typeof until.toolSucceeded === 'string') return events.some(event => event.type === 'tool' && event.source === 'skillpilot' && event.component !== true && callMayBe(event, until.toolSucceeded) && toolSucceeded(event))
  return false
}

/**
 * The coach's successful opening of a card practice in the turn directly before a card-practice
 * turn: the component of that answer is the one the learner rates in.
 */
export function cardPracticeOpening(scenario, turnId, events) {
  const previous = scenario.turns[scenario.turns.findIndex(turn => turn.id === turnId) - 1]?.id
  if (previous === undefined) return undefined
  // The last answer is what follows the learner's last message: a turn of several rounds has several answers.
  const own = events.findIndex(event => event.turnId === turnId)
  const before = own < 0 ? events : events.slice(0, own)
  return before.slice(before.findLastIndex(event => event.type === 'user') + 1).findLast(event => event.type === 'tool' && event.turnId === previous && event.source === 'skillpilot' && event.component !== true && callMayBe(event, MEMORY_PRACTICE) && toolSucceeded(event))
}

/**
 * How many cards have another stored schedule after one card practice than before it: every
 * stored rating gives its card a new one, whatever the rating was.
 */
export function ratingsStoredBetween(before, after) {
  const earlier = new Set(before?.cards?.schedules ?? [])
  return (after?.cards?.schedules ?? []).filter(schedule => !earlier.has(schedule)).length
}

/** The card ratings the backend stored during the card practices of one dialogue. */
export const storedCardRatings = events => events.filter(event => event.type === 'component').reduce((sum, event) => sum + (Number.isSafeInteger(event.storedRatings) ? event.storedRatings : 0), 0)

/**
 * The stored state of the cards of some deck goals, as `client-state` of each deck goal returns
 * it. `schedules` holds one digest per card with a stored state, of the card and its repetition
 * schedule: it tells whether a card's schedule changed and carries neither a card ID nor a text.
 */
export function cardCounts(clientStates) {
  const cards = clientStates.flatMap(state => Object.entries(isObject(state?.srsState) ? state.srsState : {})).filter(([, card]) => isObject(card))
  const digest = ([cardId, card]) => createHash('sha256').update(JSON.stringify([cardId, card.interval ?? null, card.repetition ?? null, card.ef ?? null, card.nextReview ?? null])).digest('hex').slice(0, 16)
  return {
    reviewed: cards.filter(([, card]) => Number.isSafeInteger(card.repetition) && card.repetition >= 1).length, recallPassed: cards.filter(([, card]) => card.verifiedRecall?.status === 'passed').length,
    schedules: cards.map(digest).sort(),
  }
}

/**
 * Which tools of the candidate the model called successfully in a run, over all its cases. A call
 * the page displayed without a tool name counts only for the tool it was decided to be; a call
 * that fits several tools is listed under `undecidedOnly` for each tool it may be and no other
 * call decides. The component-only tools are named with what the backend stored for them.
 */
export function toolCoverage(cases, catalog) {
  const calls = cases.flatMap(entry => (entry.events ?? []).filter(event => event.type === 'tool' && event.source === 'skillpilot' && event.component !== true && toolSucceeded(event)))
  const decided = name => calls.filter(event => event.name === name).length
  const exercised = Object.fromEntries([...catalog].sort().map(name => [name, decided(name)]))
  const missing = Object.keys(exercised).filter(name => exercised[name] === 0)
  const undecidedOnly = missing.filter(name => calls.some(event => callMayBe(event, name)))
  const cardRatings = cases.reduce((sum, entry) => sum + storedCardRatings(entry.events ?? []), 0)
  return {
    complete: missing.length === 0 && cardRatings > 0, exercised, missing: missing.filter(name => !undecidedOnly.includes(name)), undecidedOnly,
    componentOnly: Object.fromEntries(APP_ONLY_TOOLS.map(name => [name, { storedCardRatings: cardRatings }])),
  }
}

export function summarizeRun(cases, expectedIds, repetitions) {
  const expected = expectedIds.flatMap(id => Array.from({ length: repetitions }, (_, index) => `${id}/${index + 1}`)).sort()
  const actual = cases.map(entry => `${entry.id}/${entry.repetition}`).sort()
  const complete = JSON.stringify(actual) === JSON.stringify(expected)
  return { status: complete && cases.every(entry => entry.status === 'passed') ? 'passed' : 'failed', complete, passed: cases.filter(entry => entry.status === 'passed').length, total: expected.length }
}
