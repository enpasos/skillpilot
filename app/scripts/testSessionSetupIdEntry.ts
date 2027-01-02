import { readFileSync } from 'node:fs'

import { sanitizeSkillpilotId } from '../src/utils/skillpilotId'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const sessionSetupSource = readFileSync(
  new URL('../src/components/SessionSetup.tsx', import.meta.url),
  'utf8',
)
const idEntrySource = readFileSync(
  new URL('../src/components/learningStart/SkillpilotIdEntry.tsx', import.meta.url),
  'utf8',
)
const germanLocaleSource = readFileSync(
  new URL('../src/locales/de.ts', import.meta.url),
  'utf8',
)
const englishLocaleSource = readFileSync(
  new URL('../src/locales/en.ts', import.meta.url),
  'utf8',
)
const learnerViewSource = readFileSync(
  new URL('../src/views/LearnerView.tsx', import.meta.url),
  'utf8',
)
const learnerDataManagementSource = readFileSync(
  new URL('../src/utils/learnerDataManagement.ts', import.meta.url),
  'utf8',
)
const ciWorkflowSource = readFileSync(
  new URL('../../.github/workflows/ci.yml', import.meta.url),
  'utf8',
)

const openLearnerStart = sessionSetupSource.match(
  /const openLearnerStart = \(\) => \{([\s\S]*?)\n {2}\}\n\n {2}const openTrainerStart/u,
)?.[1] ?? ''

assert(openLearnerStart, 'learner start handler exists')
assert(
  openLearnerStart.includes('readActiveSkillpilotId(window.localStorage, window.sessionStorage)')
    && openLearnerStart.includes('setAutoResumeLearnerId(activeId)')
    && !openLearnerStart.includes("Storage.getItem("),
  'learner start brings back only the ID of this tab or one that the learner let this browser remember',
)
assert(
  sessionSetupSource.includes(
    'storeActiveSkillpilotId(window.localStorage, window.sessionStorage, sanitizedId, rememberId)',
  )
    && !sessionSetupSource.includes("localStorage.setItem('skillpilot_id'"),
  'starting stores the SkillPilot ID only according to the learner\'s secure or convenient choice',
)
assert(
  sessionSetupSource.includes('storeActiveSkillpilotId(window.localStorage, window.sessionStorage, sanitizedLearnerId, false)'),
  'choosing secure moves the remembered copy into the tab at once',
)
assert(
  !sessionSetupSource.includes('localSkillpilotLogin')
    && !sessionSetupSource.includes('storedLogin'),
  'legacy saved-access flow is not wired into SessionSetup',
)
assert(
  !germanLocaleSource.includes('Gespeicherten Zugang verwenden')
    && !englishLocaleSource.includes('Use saved access'),
  'legacy saved-access copy is absent in both languages',
)

const skillpilotIdInput = idEntrySource.match(
  /<input\s+id="skillpilotIdInput"([\s\S]*?)\/>/u,
)?.[1] ?? ''

assert(skillpilotIdInput, 'SkillPilot ID input exists')
assert(
  skillpilotIdInput.includes('bg-white')
    && !skillpilotIdInput.includes('bg-sky-50'),
  'SkillPilot ID input uses a white light-mode background',
)

const learnerCockpitLink = sessionSetupSource.match(
  /<a\b([^>]*)>\s*<Compass size=\{16\} aria-hidden="true" \/>\s*\{t\.startPage\.login\.cockpitButton\}\s*<\/a>/u,
)?.[1] ?? ''

assert(learnerCockpitLink, 'learner cockpit control is a link')
assert(
  learnerCockpitLink.includes('href={personalCurriculumReady ? learnerCockpitHref : undefined}')
    && !learnerCockpitLink.includes('target=')
    && !learnerCockpitLink.includes('rel='),
  'learner cockpit opens in this tab, so a tab-only access stays with it',
)
assert(
  learnerCockpitLink.includes('onClick={handleOpenLearnerCockpit}')
    && sessionSetupSource.includes('persistLearnerStart(sanitizedLearnerId)'),
  'learner cockpit persists the confirmed learner setup before opening',
)

assert(
  sessionSetupSource.includes(
    'const checkLearner = React.useCallback(async (id: string, markActivity = false): Promise<boolean>',
  )
    && sessionSetupSource.includes('if (markActivity) {')
    && sessionSetupSource.includes('await requestLearnerResume(fetch, apiBase, sanitizedId)'),
  'learner resume is an explicit opt-in boundary of the ID check',
)

const openLearnerHandler = sessionSetupSource.match(/const handleOpenLearner = async \(\) => \{([\s\S]*?)\n {2}\}\n/u)?.[1] ?? ''
assert(
  openLearnerHandler.includes('checkLearner(sanitizedId, true)'),
  'continuing with a confirmed ID records successful resume activity',
)

const adoptNewId = sessionSetupSource.match(/const adoptNewId = \(id: string, remember = false\) => \{([\s\S]*?)\n {2}\}\n/u)?.[1] ?? ''
assert(
  adoptNewId.includes('setRememberId(remember)')
    && sessionSetupSource.includes('storeActiveSkillpilotId(window.localStorage, window.sessionStorage, sanitizedLearnerId, rememberId)'),
  'a new ID starts as secure, and every confirmed ID stays with its tab at once',
)
assert(
  sessionSetupSource.split('requestNewId()').length === 2
    && sessionSetupSource.split('createSkillpilotId()').length === 3,
  'only the answered questions or „Neue ID erstellen“ create an ID',
)

const idFileHandlers = sessionSetupSource.slice(
  sessionSetupSource.indexOf('const handleSkillpilotIdFileChange = async'),
  sessionSetupSource.indexOf('const requestNewId = async'),
)
assert(
  idFileHandlers.includes('decryptSkillpilotIdFileContent')
    && !idFileHandlers.includes('requestLearnerResume')
    && !idFileHandlers.includes('/resume'),
  'selecting or decrypting an ID file does not itself record activity',
)

const cockpitResumeEffect = learnerViewSource.slice(
  learnerViewSource.indexOf('const resumeId = skillpilotId'),
  learnerViewSource.indexOf(
    'const queryParams = useMemo',
    learnerViewSource.indexOf('const resumeId = skillpilotId'),
  ),
)
assert(
  cockpitResumeEffect.includes('learnerResumeAttemptedIdRef.current === resumeId')
    && cockpitResumeEffect.includes('learnerResumeAttemptedIdRef.current = resumeId')
    && cockpitResumeEffect.includes('await requestLearnerResume(fetch, apiBase, resumeId)'),
  'the mounted cockpit records resume exactly once per learner ID change',
)
assert(
  !cockpitResumeEffect.includes('setInterval')
    && !cockpitResumeEffect.includes('setTimeout'),
  'cockpit activity tracking is a mount boundary, not a background timer',
)
assert(
  cockpitResumeEffect.includes('const retention = await requestLearnerResume(fetch, apiBase, resumeId)')
    && cockpitResumeEffect.includes('setLearnerRetention(retention)'),
  'the cockpit resume response immediately supplies the displayed retention status',
)

const deletionHandler = learnerViewSource.slice(
  learnerViewSource.indexOf('const handleLearnerDeletion = useCallback'),
  learnerViewSource.indexOf('\n\n  return (', learnerViewSource.indexOf('const handleLearnerDeletion = useCallback')),
)
assert(
  deletionHandler.indexOf('await requestLearnerDeletion(fetch, apiBase, skillpilotId)')
    < deletionHandler.indexOf('clearDeletedLearnerBrowserState('),
  'manual deletion never clears browser state before the server result',
)
assert(
  deletionHandler.includes('error instanceof LearnerDataApiError && error.status === 404')
    && deletionHandler.includes('clearDeletedLearnerBrowserState(')
    && deletionHandler.includes("setLearnerDeleteError(\n        'failed',"),
  'an already deleted learner is locally closed out while other failures preserve browser state',
)
assert(
  learnerDataManagementSource.includes('body: JSON.stringify({ confirmationSkillpilotId: id })'),
  'manual deletion carries the exact ID confirmation body',
)

const exportHandler = learnerViewSource.slice(
  learnerViewSource.indexOf('const handleExport = useCallback'),
  learnerViewSource.indexOf('const syncClientData = useCallback'),
)
assert(
  exportHandler.indexOf("downloadJsonPayload(exportPayload, 'learner_data')")
    < exportHandler.indexOf('await loadLearnerRetentionRef.current()')
    && exportHandler.indexOf('await loadLearnerRetentionRef.current()')
      < exportHandler.indexOf("onNotify?.('success', t.notifications.learnerExported)"),
  'a completed learner export reloads visible retention before reporting success',
)
assert(
  !exportHandler.slice(exportHandler.indexOf('} else {')).includes('loadLearnerRetentionRef.current'),
  'failed exports do not claim activity by refreshing retention',
)
assert(
  ciWorkflowSource.includes('run: npm run test:learner-data-management'),
  'learner data management coverage is wired into frontend CI',
)

assert(
  learnerViewSource.indexOf('hasUnsignedLegacySrsData(json)')
    < learnerViewSource.indexOf('const payloadToSend: unknown = json.serverExport ?? json')
    && !learnerViewSource.includes('clientDataToRestore')
    && learnerViewSource.includes('queueToastForNextLoad(\'success\', t.notifications.learnerImported)'),
  'legacy flashcard archives are checked before the atomic server import; no unsigned follow-up restore can report partial success',
)
assert(
  learnerViewSource.includes('Diese ältere Sicherung kann die Lernkartenerfolge nicht zuverlässig wiederherstellen')
    && learnerViewSource.includes('This older backup cannot reliably restore flashcard achievements'),
  'an unrestorable legacy flashcard archive has an explanation in German and English',
)

// Whoever types an ID from paper may leave out the hyphens, and a word processor makes other dashes of them. Everything else stays as it was typed.
const ID = '11111111-2222-4333-8444-555555555555'
for (const typed of [ID, ` ${ID}\n`, ID.replaceAll('-', ''), ID.replaceAll('-', '–'), ID.replaceAll('-', '\u2011'), ID.replaceAll('-', ' - '), '1111 1111 2222 4333 8444 5555 5555 5555']) {
  assert(sanitizeSkillpilotId(typed) === ID, `“${typed}” is read as the ID; got ${sanitizeSkillpilotId(typed)}`)
}
for (const [typed, read] of [['', ''], [null, ''], ['1111111122224333844455555555555', '1111111122224333844455555555555'], ['learner-1', 'learner-1'], ['ABCDEFAB11114222A333ABCDEFABCDEF', 'ABCDEFAB-1111-4222-A333-ABCDEFABCDEF']] as const) {
  assert(sanitizeSkillpilotId(typed) === read, `“${typed}” stays “${read}”; got ${sanitizeSkillpilotId(typed)}`)
}

console.log('fresh SkillPilot ID entry tests passed')
