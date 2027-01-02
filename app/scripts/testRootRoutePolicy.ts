import assert from 'node:assert/strict'
import { getPublicLandingCopy } from '../src/utils/publicLandingCopy'
import { readFileSync } from 'node:fs'

import {
  roleAt,
  shouldRunApplicationCore,
  shouldRenderSessionSetup,
  shouldSyncRouteStateToUrl,
  type AppRole,
} from '../src/utils/rootRoutePolicy'

assert.equal(
  shouldRenderSessionSetup({
    pathname: '/',
    hasActiveSession: true,
    canRenderAnonymousExplorer: false,
  }),
  true,
  'the root URL must remain the setup page when a learner session is stored',
)
assert.equal(
  shouldRenderSessionSetup({
    pathname: '/',
    hasActiveSession: false,
    canRenderAnonymousExplorer: false,
  }),
  true,
  'the root URL must remain the setup page without a stored session',
)
assert.equal(
  shouldSyncRouteStateToUrl('/'),
  false,
  'stored landscape and filter state must not be appended to the root URL',
)
assert.equal(
  shouldRunApplicationCore('/'),
  false,
  'the application core must not issue catalog, profile, or mastery requests on the start page',
)
assert.equal(
  shouldRunApplicationCore('/lernzielbuch'),
  false,
  'the public learning-goal book must not issue catalog, profile, or mastery requests',
)
assert.equal(
  shouldSyncRouteStateToUrl('/lernzielbuch/'),
  false,
  'the learning-goal book must not synchronize stored learner state into its URL',
)
assert.equal(
  shouldRunApplicationCore('/lernziel-feedback'),
  false,
  'the feedback-pilot placeholder must not issue learner or mastery requests',
)
for (const route of ['/presentation', '/learning-map', '/coaching']) {
  for (const suffix of ['', '/de', '/en/']) {
    const path = route + suffix
    assert.equal(shouldRunApplicationCore(path), false, `the film at ${path} opens without a learner session`)
    assert.equal(shouldSyncRouteStateToUrl(path), false, `the film at ${path} keeps its public URL`)
  }
}

assert.equal(
  shouldRunApplicationCore('/plugins'),
  false,
  'the public plugin guide must not issue catalog, profile, or mastery requests',
)
assert.equal(
  shouldSyncRouteStateToUrl('/plugins/'),
  false,
  'the public plugin guide must not synchronize stored learner state into its URL',
)
assert.equal(
  shouldRunApplicationCore('/betreuung'),
  false,
  'the public teacher-supervision invitation must not issue catalog, profile, or mastery requests',
)
assert.equal(
  shouldSyncRouteStateToUrl('/betreuung/'),
  false,
  'the public teacher-supervision invitation must not synchronize stored learner state into its URL',
)
assert.equal(
  shouldRenderSessionSetup({
    pathname: '/learner',
    hasActiveSession: true,
    canRenderAnonymousExplorer: false,
  }),
  false,
  'an explicit learner URL must open the learner application',
)
assert.equal(
  shouldRenderSessionSetup({
    pathname: '/learner/example-goal',
    hasActiveSession: true,
    canRenderAnonymousExplorer: false,
  }),
  false,
  'an explicit learner goal URL must open the learner application',
)
assert.equal(
  shouldRenderSessionSetup({
    pathname: '/explorer',
    hasActiveSession: false,
    canRenderAnonymousExplorer: true,
  }),
  false,
  'an explicitly scoped anonymous explorer URL must remain available',
)
assert.equal(
  shouldRenderSessionSetup({
    pathname: '/explorer',
    hasActiveSession: false,
    canRenderAnonymousExplorer: false,
  }),
  true,
  'an anonymous explorer URL without a selected landscape must use setup',
)
assert.equal(
  shouldSyncRouteStateToUrl('/learner'),
  true,
  'the learner application may synchronize its selected landscape to the URL',
)
assert.equal(
  shouldRunApplicationCore('/learner'),
  true,
  'an explicit learner URL must activate the application core',
)

// The address names the area. The teacher area needs accepted terms, the Cockpit needs the ID of a learner.
for (const [pathname, role, termsAccepted, hasLearner, expected] of [
  ['/trainer', null, true, false, 'trainer'],
  ['/trainer/a-goal', 'learner', true, true, 'trainer'],
  ['/trainer', 'learner', false, true, null],
  ['/trainer', 'explorer', false, false, null],
  ['/trainer', 'trainer', false, false, 'trainer'],
  ['/learner', 'trainer', true, true, 'learner'],
  ['/learner/a-goal', null, true, true, 'learner'],
  ['/learner', 'trainer', true, false, 'trainer'],
  ['/learner', null, true, false, null],
  ['/', 'trainer', true, true, 'trainer'],
  ['/explorer', 'trainer', true, true, 'trainer'],
  ['/trainers', 'learner', true, true, 'learner'],
] as [string, AppRole | null, boolean, boolean, AppRole | null][]) {
  assert.equal(roleAt(pathname, role, { termsAccepted: () => termsAccepted, hasLearner: () => hasLearner }), expected, `${role} at ${pathname}`)
}

const appSource = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const appCoreSource = readFileSync(new URL('../src/hooks/useAppCore.ts', import.meta.url), 'utf8')
const coachSetupSource = readFileSync(new URL('../src/views/CoachProviderMatrixView.tsx', import.meta.url), 'utf8')

assert.match(
  appSource,
  /enabled:\s*shouldRunApplicationCore\(normalizedPath\)/u,
  'App must disable its core through the tested root-route policy',
)
assert.equal(
  (appSource.match(/<Route path="\/plugins" element=\{<PluginCatalogView \/>\} \/>/gu) ?? []).length,
  2,
  'App must expose the lazy plugin catalog in both public and authenticated router branches',
)
assert.match(
  appSource,
  /path === '\/plugins'\s*\? 'noindex, nofollow'/u,
  'the controlled plugin beta route must remain excluded from search indexing',
)
assert.match(
  appSource,
  /'Learning coach plugin beta'\s*:\s*'Lerncoach-Plugin-Beta'/u,
  'the plugin guide metadata must describe the current plugin beta',
)
assert.match(
  appSource,
  /Set up and update SkillPilot in Claude and ChatGPT Desktop; view setup for the controlled Gemini beta test/u,
  'the English plugin guide description must identify Claude and ChatGPT Desktop setup and the controlled Gemini beta test',
)
assert.match(
  appSource,
  /SkillPilot in Claude und ChatGPT Desktop einrichten und aktualisieren; Einrichtung für den kontrollierten Gemini-Betatest ansehen/u,
  'the German plugin guide description must identify Claude and ChatGPT Desktop setup and the controlled Gemini beta test',
)
assert.doesNotMatch(
  coachSetupSource,
  /to="\/plugins"/u,
  'the controlled plugin beta route must not be promoted from the public account comparison',
)
// The start page says in one sentence what a learner needs. What is only being tried out stands in the comparison of the accounts.
for (const [language, access] of Object.entries({
  de: 'SkillPilot ist kostenlos und in der Beta. Zum Lernen brauchst du Claude Pro (Abo, ab 18 Jahren) oder ChatGPT Desktop (Windows).',
  en: 'SkillPilot is free and in beta. To learn, you need Claude Pro (subscription, 18 and over) or ChatGPT Desktop (Windows).',
})) {
  assert.equal(getPublicLandingCopy(language as 'de' | 'en').learning.access.text, access, `${language}: the start page presents Claude access and the ChatGPT Desktop beta`)
}
assert.match(
  appSource,
  /if \(isRootRoute\(normalizedPath\)\) \{\s*return sessionSetupElement\s*\}/u,
  'App must render setup directly for the root route',
)
assert.doesNotMatch(
  appSource,
  /<Route path="\/" element=\{<Navigate/u,
  'App must not contain a fallback root redirect',
)
assert.match(
  appCoreSource,
  /if \(!shouldSyncRouteStateToUrl\(location\.pathname\)\) \{/u,
  'App core must not synchronize stored route state into the root URL',
)
assert.match(
  appCoreSource,
  /allowImplicitRoot:\s*role !== 'trainer'/u,
  'a trainer overview must not acquire the sole package root as a hidden global course context',
)

console.log('Root route policy passed.')
