// SPDX-License-Identifier: Apache-2.0
// Cover the full and focused routes, their shared contracts and the original shadow gates.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const require = createRequire(new URL('../app/package.json', import.meta.url))
const { load: loadYaml } = require('js-yaml')
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const workflow = loadYaml(read('.github/workflows/ci.yml'))
const jobs = workflow.jobs

const quickTier = [
  'action-regression-ci',
  'openai-mcp-app-ci',
  'claude-connector-v1-ci',
  'openai-v1-public-edge-ci',
  'quick-checks',
  'backend-quick-checks',
]
const completeJobs = [
  'goal-book-publication', 'frontend-ci', 'goal-book-contracts', 'graph-validation',
  'curriculum-assessment-proofs', 'curriculum-integrated-build', 'curriculum-package-contracts', 'backend-ci',
]
const commands = (name) => (jobs[name].steps ?? []).map(step => step.run ?? '').join('\n')
const needs = (name) => [jobs[name].needs ?? []].flat()

test('focus contracts runs both M8 pilot checks after installing the application dependencies', () => {
  const focus = loadYaml(read('.github/workflows/ci-focus.yml')).jobs.focus
  const install = focus.steps.findIndex(step => step.run === 'npm --prefix app ci')
  assert.ok(focus.strategy.matrix.lane.includes('contracts'))
  assert.ok(install >= 0)
  assert.equal(focus.steps[install].if, "matrix.lane != 'learner'")
  for (const command of ['npm run test:m8-pilot', 'npm run report:m8-pilot']) {
    const index = focus.steps.findIndex(step => step.run?.split('\n').includes(command))
    assert.ok(index > install, `${command} must run after npm ci`)
    assert.equal(focus.steps[index].if, "matrix.lane == 'contracts'")
    assert.equal(focus.steps[index]['working-directory'], 'app')
  }
})

test('assessment proofs test learning-unit awards and check the published status without writing it', () => {
  const proofs = commands('curriculum-assessment-proofs').split('\n')
  for (const command of ['npm run test:learning-unit-quality', 'npm run check:learning-unit-quality']) {
    assert.ok(proofs.includes(command), command)
  }
  assert.ok(!proofs.includes('npm run report:learning-unit-quality'))
  const pkg = JSON.parse(read('app/package.json'))
  assert.match(pkg.scripts['check:learning-unit-quality'], /generateLearningUnitQualityStatus\.ts --check$/u)
})

test('a focused award proof exercises both Java consumers unless the full backend covers them', () => {
  const proofs = jobs['curriculum-assessment-proofs'].steps
  const consumer = proofs.find(step => step.name?.startsWith('Check the published award through'))
  assert.equal(consumer.if, "${{ needs.route.outputs.complete != 'true' && !contains(fromJSON(needs.route.outputs.extras), 'backend-ci') }}")
  assert.equal(consumer['working-directory'], 'backend')
  assert.equal(consumer['continue-on-error'], undefined)
  const checkout = proofs.find(step => step.uses?.startsWith('actions/checkout@'))
  assert.equal(checkout.with?.['sparse-checkout'], undefined)
  const production = jobs['backend-ci'].steps.find(step => step.name === 'Use production Corretto build')
  const installs = proofs.filter(step => step.run === production.run)
  assert.equal(installs.length, 1)
  const [java] = installs
  assert.equal(java.if, undefined)
  assert.equal(java['continue-on-error'], undefined)
  assert.equal(java['working-directory'] ?? jobs['curriculum-assessment-proofs'].defaults.run['working-directory'], 'app')
  const offers = proofs.find(step => step.run === 'npm run test:learning-unit-offerings')
  assert.equal(offers.if, undefined)
  assert.equal(offers['continue-on-error'], undefined)
  assert.ok(proofs.indexOf(java) < proofs.indexOf(offers))
  assert.ok(proofs.indexOf(offers) < proofs.indexOf(consumer))
  const pkg = JSON.parse(read('app/package.json'))
  assert.match(pkg.scripts['test:learning-unit-offerings'], /^tsx scripts\/reportMathPhysicsNativeInventory\.ts --output (\S+) && tsx scripts\/testMathPhysicsNativeInventory\.ts --inventory \1$/u)
  assert.match(consumer.run, /bash \.\/gradlew test --rerun/u)
  const fullPartition = read('backend/backend-assessment-tests.tsv')
  for (const test of ['CourseQualityProfileServiceTest', 'RepositoryLearningUnitQualityAwardsTest']) {
    assert.ok(consumer.run.includes('--tests com.skillpilot.backend.service.' + test))
    assert.ok(!fullPartition.includes(test), test + ' belongs to the default remainder partition')
  }
})

test('evidence and Java consumer changes reach a blocking Java lane in active and shadow PRs', () => {
  const route = loadYaml(read('.github/workflows/ci-route.yml')).jobs.route
  const policy = route.steps.find(s => s.id === 'policy').run
  const evidence = 'curricula/US/MIT_OCW/18.06-aligned/reviews/units/u15-openai-feedback-review.json'
  const output = mkdtempSync(join(tmpdir(), 'ci-award-route-'))
  try {
    for (const [file, protects] of [
      [evidence, true], ['docs/qa-ci/status/learning-unit-quality-status.json', true],
      ['backend/src/main/java/com/skillpilot/backend/service/RepositoryLearningUnitQualityAwards.java', true],
      ['backend/src/test/java/com/skillpilot/backend/service/CourseQualityProfileServiceTest.java', true],
      ['README.md', false],
    ]) {
      const classify = 'import sys,json; sys.path.insert(0,"scripts"); import ci_route; print(json.dumps(sorted(ci_route.select([sys.argv[1]], {sys.argv[2]}))))'
      const jobs = execFileSync('python3', ['-B', '-c', classify, file, evidence], {
        cwd: new URL('../', import.meta.url), encoding: 'utf8',
      }).trim()
      for (const active of ['true', 'false']) for (const draft of ['true', 'false']) {
        const path = join(output, String(protects) + active + draft + file.split('/').pop())
        execFileSync('python3', ['-c', policy], { env: {
          ...process.env, EVENT: 'pull_request', ACTIVE: active, DRAFT: draft, JOBS: jobs, GITHUB_OUTPUT: path,
        } })
        const result = Object.fromEntries(readFileSync(path, 'utf8').trim().split('\n').map(l => l.split('=')))
        const extras = JSON.parse(result.extras)
        const fullBackend = result.complete === 'true' || extras.includes('backend-ci')
        const proofs = result.complete === 'true' || extras.includes('curriculum-assessment-proofs')
        assert.equal(proofs, protects, JSON.stringify({ file, active, draft }))
        const expectsFull = protects && (active === 'true' ? file.startsWith('backend/') : draft === 'false')
        assert.equal(fullBackend, expectsFull, JSON.stringify({ file, active, draft }))
      }
    }
  } finally { rmSync(output, { recursive: true, force: true }) }
})

test('every download of the pinned Java build retries after a broken connection', () => {
  const files = [
    ...readdirSync(new URL('../.github/workflows/', import.meta.url)).map(name => `.github/workflows/${name}`),
    'run_ci.sh',
    'scripts/run_curriculum_fwu_owl_package_conformance.sh',
  ]
  // A command may go on in the next line after a backslash.
  const downloads = files.flatMap(file => read(file).replace(/\\\n\s*/gu, '').split('\n')
    .filter(line => line.includes('https://corretto.aws/')).map(line => ({ file, line })))
  assert.ok(downloads.length > 0)
  for (const { file, line } of downloads) {
    // Without --retry-all-errors curl gives up at once when the TLS handshake fails (exit code 35).
    assert.match(line, /curl -fsSL --retry [1-9]\d* --retry-all-errors --connect-timeout \d+ /u, file)
  }
})

test('marking a draft ready starts the complete check for that head', () => {
  assert.deepEqual(workflow.on.pull_request.types, ['opened', 'synchronize', 'reopened', 'ready_for_review', 'edited'])
  assert.deepEqual(workflow.on.pull_request.branches, ['main'])
  assert.deepEqual(workflow.on.push.branches, ['main'])
  assert.ok('workflow_dispatch' in workflow.on, 'A complete check must be startable by hand')
  assert.deepEqual(workflow.on.pull_request.paths, workflow.on.push.paths)
})

test('focus runs on every main PR and only the owner variable activates its gate', () => {
  assert.equal(workflow.on.pull_request.paths, undefined)
  assert.equal(workflow.on.push.paths, undefined)
  assert.ok(workflow.on.schedule.length)
  assert.equal(jobs.focus.uses, './.github/workflows/ci-focus.yml')
  assert.equal(jobs.route.uses, './.github/workflows/ci-route.yml')
  const focus = loadYaml(read('.github/workflows/ci-focus.yml')).jobs.focus
  assert.match(focus['continue-on-error'], /pull_request.*vars.HESSEN_FOCUS_CI_ENABLED != 'true'/u)
  assert.deepEqual([...focus.strategy.matrix.lane].sort(), ['books', 'cockpit', 'contracts', 'course', 'learner'])
  assert.deepEqual(needs('claude-connector-v1-ci'), ['route'])
  assert.equal(jobs['claude-connector-v1-ci'].if, undefined)
  assert.match(jobs['claude-connector-v1-ci']['continue-on-error'], /needs.route.outputs.quick != 'true'/u)
})

test('prior gates block their original tiers in shadow and selected jobs block when active', () => {
  for (const [tier, ids] of [['quick', quickTier.filter(id => id !== 'claude-connector-v1-ci')], ['complete', completeJobs]]) {
    for (const id of ids) {
      assert.ok(needs(id).includes('route'))
      assert.ok(jobs[id].if.includes(`needs.route.outputs.${tier} == 'true'`), `${id} must retain the full tier`)
      assert.ok(jobs[id].if.includes(`contains(fromJSON(needs.route.outputs.extras), '${id}')`))
      assert.equal(jobs[id]['continue-on-error'], undefined)
    }
  }
})

test('jobs that consume the goal books wait for the same-run verified build', () => {
  for (const name of ['graph-validation', 'curriculum-assessment-proofs', 'curriculum-package-contracts', 'backend-ci']) {
    assert.deepEqual(needs(name), ['route'], `${name} can start without the book build`)
  }
  const consumers = completeJobs.filter(name => (jobs[name].steps ?? []).some(
    step => /^actions\/download-artifact@/u.test(step.uses ?? '') && /^goal-book-/u.test(step.with?.name ?? '')))
  assert.deepEqual(consumers.sort(), ['curriculum-integrated-build', 'frontend-ci', 'goal-book-contracts'])
  for (const name of consumers) {
    assert.deepEqual(needs(name), ['route', 'goal-book-publication'], `${name} must wait for the goal-book build`)
    const artifact = jobs[name].steps.find(step => /^actions\/download-artifact@/u.test(step.uses ?? ''))
    assert.match(artifact.with.name, /^goal-book-publication-\$\{\{ github\.sha \}\}$/u,
      `${name} must restore the artifact of its own run`)
  }
})

test('the verified book catalog tests run once, in the job with the artifact', () => {
  const catalogTest = 'com.skillpilot.backend.goalfeedback.GoalFeedbackPublishedCatalogTest'
  const bookSteps = jobs['goal-book-contracts'].steps
  const restoreIndex = bookSteps.findIndex(step => step.name === 'Restore same-run verified goal-book publications')
  const testIndex = bookSteps.findIndex(step => step.run === `bash ./gradlew test --tests ${catalogTest}`)
  assert.ok(restoreIndex >= 0 && testIndex > restoreIndex)
  assert.equal(bookSteps[testIndex]['working-directory'], 'backend')
  assert.equal(jobs['backend-ci'].env.ORG_GRADLE_PROJECT_backendExcludePublishedCatalog, 'true')
  assert.equal(jobs['goal-book-contracts'].env?.ORG_GRADLE_PROJECT_backendExcludePublishedCatalog, undefined)
  const gradle = read('backend/build.gradle.kts')
  assert.ok(gradle.includes('providers.gradleProperty("backendExcludePublishedCatalog").orNull == "true"'))
  assert.ok(gradle.includes(`filter.excludeTestsMatching("${catalogTest}")`))
})

test('the quick tier only repeats checks; it never is the only place of one', () => {
  const complete = completeJobs.map(commands).join('\n')
  for (const command of [
    'npm run lint',
    'npm run validate:graph',
    'python scripts/validate_schemas.py',
    'python3 -B ../scripts/test_run_backend_ci.py',
  ]) {
    assert.ok(commands('quick-checks').includes(command) || commands('backend-quick-checks').includes(command),
      `Quick tier lost its early repeat: ${command}`)
    assert.ok(complete.includes(command), `The complete check must contain: ${command}`)
  }
  // The type-check and the compile are part of the complete application and backend builds.
  assert.match(commands('quick-checks'), /npx --no-install tsc -b/u)
  assert.match(complete, /npm run build:application/u)
  assert.match(commands('backend-quick-checks'), /run_backend_ci\.py --compile-only/u)
  assert.doesNotMatch(commands('backend-quick-checks'), /--manifest/u)
})

test('the complete check keeps complementary backend partitions and the specialist environment', () => {
  const backend = jobs['backend-ci']
  assert.deepEqual(backend.strategy.matrix.partition, ['remainder', 'assessment'])
  assert.equal(backend.strategy['fail-fast'], false)
  const remainder = backend.steps.find(step => step.id === 'backend-tests')
  assert.equal(remainder.if, "matrix.partition == 'remainder'")
  assert.match(remainder.run, /--manifest "\$\{BACKEND_FAILURE_MANIFEST\}" --partition remainder/u)
  const assessment = backend.steps.find(step => step.name === 'Run backend assessment tests')
  assert.equal(assessment.if, "matrix.partition == 'assessment'")
  assert.match(assessment.run, /test --rerun .* -PbackendTestPartition=assessment/u)
  const verifier = backend.steps.find(step => step.name === 'Verify backend test partition')
  assert.equal(verifier.if, undefined)
  assert.match(verifier.run, /verify_backend_test_partition\.py/u)
  const specialized = jobs['backend-assessment-specialized']
  assert.equal(specialized.uses, './.github/workflows/assessment-completion.yml')
  assert.deepEqual(specialized.with, { specialized_only: true })
})

test('the full backend matrix runs every shard and both defaults exactly once', () => {
  const backend = jobs['backend-ci']
  const matrix = backend.strategy.matrix
  const expected = new Set(['remainder/default', 'assessment/default'])
  for (const row of read('backend/backend-test-shards.tsv').trim().split('\n')) {
    const [partition, shard] = row.split('\t')
    expected.add(partition + '/' + shard)
  }
  const actual = matrix.partition.flatMap(partition => matrix.shard
    .filter(shard => !matrix.exclude.some(row => row.partition === partition && row.shard === shard))
    .map(shard => partition + '/' + shard))
  assert.deepEqual(actual.sort(), [...expected].sort())
  const scoped = backend.steps.filter(step => step.env?.ORG_GRADLE_PROJECT_backendTestShard === '${{ matrix.shard }}')
  assert.deepEqual(scoped.map(step => step.name), ['Run backend tests', 'Run backend assessment tests'])
  assert.equal(backend.env.ORG_GRADLE_PROJECT_backendTestShard, undefined)
  const verifier = backend.steps.find(step => step.name === 'Verify backend test partition')
  assert.ok(verifier.run.includes('--shard "${{ matrix.shard }}"'))
  const evidence = backend.steps.find(step => step.name === 'Retain backend assessment test evidence')
  assert.ok(evidence.with.name.includes('${{ matrix.shard }}'))
  const cache = backend.steps.filter(step => step.with?.key?.startsWith('backend-failures-'))
  assert.equal(cache.length, 2)
  assert.ok(cache[0].with.key.includes('${{ matrix.shard }}'))
  assert.equal(cache[0].with.key, cache[1].with.key)
  assert.ok(jobs['full-report'].needs.includes('backend-ci'))
})

test('a newer commit of a pull request or of main cancels the older run; scheduled and manual runs stay', () => {
  // Product Owner, 1 December 2026: main keeps one full report, for its newest commit.
  const { group, 'cancel-in-progress': cancel } = workflow.concurrency
  for (const event of ['pull_request', 'push']) {
    assert.ok(group.includes(`github.event_name == '${event}'`), `${event} runs share the group of their ref`)
    assert.ok(cancel.includes(`github.event_name == '${event}'`), `${event} runs cancel their older run`)
  }
  assert.match(group, /github\.ref \|\| github\.run_id/u)
  assert.doesNotMatch(cancel, /schedule|workflow_dispatch/u)
})

test('assessment-only events retain the standalone lane and all main trigger paths are covered', () => {
  const assessment = loadYaml(read('.github/workflows/assessment-completion.yml'))
  assert.ok(assessment.on.pull_request.paths.includes('docs/dev/assessment-gated-completion-implementation-plan.md'))
  assert.match(assessment.jobs['authoring-and-ui'].if, /inputs.authoring_only/u)
  const route = assessment.jobs['backend-and-postgres'].if
  for (const term of ['inputs.specialized_only', "github.event_name == 'workflow_dispatch'", "github.base_ref != 'main'",
    'github.event.pull_request.draft', "vars.HESSEN_FOCUS_CI_ENABLED != 'true'"]) assert.ok(route.includes(term))
  assert.equal(jobs['assessment-authoring'].with.authoring_only, true)
  assert.match(jobs['backend-assessment-specialized'].if, /backend-and-postgres.*backend-ci/u)
  assert.match(assessment.concurrency.group, /specialized.*authoring.*standalone/u)
})

test('a draft against main runs the specialized partition; all assessment tests stay where nothing else runs them', () => {
  // 9 December 2026: the assessment tests took 106 minutes in three test JVMs of the complete check.
  // The standalone lane runs one JVM, so a draft waits for them only in the complete check.
  const lane = loadYaml(read('.github/workflows/assessment-completion.yml')).jobs['backend-and-postgres']
  const quick = "(inputs.specialized_only || (github.event_name == 'pull_request' && github.base_ref == 'main'))"
  assert.equal(lane.env.BACKEND_TEST_PARTITION, `\${{ ${quick} && 'specialized' || 'assessment-standalone' }}`)
  assert.equal(lane['timeout-minutes'], `\${{ ${quick} && 40 || 180 }}`)
  const run = lane.steps.find(step => step.run?.includes('./gradlew test'))
  assert.match(run.run, /-PbackendTestPartition="\$\{BACKEND_TEST_PARTITION\}"/u)
  const verifier = lane.steps.find(step => step.run?.includes('verify_backend_test_partition.py'))
  assert.match(verifier.run, /verify_backend_test_partition\.py "\$\{BACKEND_TEST_PARTITION\}" backend\/build\/test-results\/test/u)
  assert.equal(verifier.if, 'always()')
  // The complete check runs the partition this lane leaves out for a draft.
  assert.deepEqual(jobs['backend-ci'].strategy.matrix.partition, ['remainder', 'assessment'])
})

test('split jobs keep the environment of the job they were split from', () => {
  const stepNames = (name) => jobs[name].steps.map(step => step.name ?? step.uses)
  const until = (name, last) => stepNames(name).slice(0, stepNames(name).indexOf(last) + 1)
  const restore = 'Restore same-run verified goal-book publications'
  assert.deepEqual(until('goal-book-contracts', restore), until('frontend-ci', restore))
  const setup = 'Install pinned Playwright Chromium'
  for (const name of ['curriculum-assessment-proofs', 'curriculum-integrated-build', 'curriculum-package-contracts']) {
    assert.deepEqual(until(name, setup), until('graph-validation', setup))
    assert.equal(jobs[name]['runs-on'], jobs['graph-validation']['runs-on'])
    assert.deepEqual(jobs[name].defaults, jobs['graph-validation'].defaults)
  }
  assert.equal(jobs['goal-book-contracts']['runs-on'], jobs['frontend-ci']['runs-on'])
  assert.deepEqual(jobs['goal-book-contracts'].defaults, jobs['frontend-ci'].defaults)
})

test('complete curriculum CI enforces the catalog and policy against the trusted base', () => {
  const graph = commands('graph-validation')
  const local = read('run_ci.sh')
  for (const command of ['npm run check:transitive-minimality', 'npm run test:curriculum-maturity-floors']) {
    assert.ok(graph.includes(command), `Remote curriculum gate missing: ${command}`)
    assert.ok(local.includes(command), `Local curriculum gate missing: ${command}`)
  }
  assert.match(local, /npm run check:curriculum-maturity-floors -- --base-ref origin\/main/u)
  const step = jobs['graph-validation'].steps.find(step => step.name === 'Verify committed curriculum quality status')
  assert.equal(step.env.MATURITY_POLICY_BASE, "${{ github.event.pull_request.base.sha || github.event.before || 'origin/main' }}")
  assert.match(step.run, /git fetch --no-tags --depth=1 origin/u)
  assert.match(step.run, /npm run check:curriculum-maturity-floors -- --base-ref "\$\{MATURITY_POLICY_BASE\}"/u)
  assert.equal(step['continue-on-error'], undefined)
  assert.ok(commands('curriculum-assessment-proofs').includes('npm run test:graph-gate-contracts'))
  const proofSteps = jobs['curriculum-assessment-proofs'].steps
  const pythonIndex = proofSteps.findIndex(step => step.name === 'Set up Python for curriculum proof receipts')
  const installIndex = proofSteps.findIndex(step => step.name === 'Install Python dependencies for curriculum proof receipts')
  const gateIndex = proofSteps.findIndex(step => step.run === 'npm run test:graph-gate-contracts')
  assert.ok(pythonIndex >= 0 && installIndex > pythonIndex && gateIndex > installIndex,
    'Python and its pinned release-model dependencies must be ready before the receipt gate')
  assert.equal(proofSteps[pythonIndex].uses, 'actions/setup-python@v6')
  assert.equal(proofSteps[pythonIndex].with['python-version'], '3.10')
  assert.equal(proofSteps[installIndex].run,
    'python -m pip install -r ../scripts/curriculum_package_validation_requirements.txt')
  assert.equal(proofSteps[installIndex]['continue-on-error'], undefined)
  const scripts = JSON.parse(read('app/package.json')).scripts
  assert.ok(scripts['test:graph-gate-contracts'].includes('npm run test:historical-review-receipts'))
  assert.match(scripts['test:historical-review-receipts'], /^python3 -B /u)
})

test('every semantic-route consumer fetches and inherits the exact PR or previous-push policy base', () => {
  const trustedBase = "${{ github.event.pull_request.base.sha || github.event.before || 'origin/main' }}"
  const consumers = Object.entries(jobs).filter(([, job]) => (job.steps ?? []).some(step =>
    /npm run (?:validate:graph|test:hard-learning-routes)(?:\s|$)/u.test(step.run ?? '')))
  assert.deepEqual(consumers.map(([name]) => name).sort(), ['curriculum-assessment-proofs', 'graph-validation', 'quick-checks'])
  for (const [name, job] of consumers) {
    assert.equal(job.env.SEMANTIC_ROUTE_POLICY_BASE, trustedBase, `${name} must use PR base or push-before, never its own main head`)
    const fetchIndex = job.steps.findIndex(step => step.name === 'Fetch trusted semantic-route policy base')
    const consumerIndex = job.steps.findIndex(step => /npm run (?:validate:graph|test:hard-learning-routes)(?:\s|$)/u.test(step.run ?? ''))
    assert.ok(fetchIndex >= 0 && fetchIndex < consumerIndex, `${name} must fetch before semantic-route evaluation`)
    const fetch = job.steps[fetchIndex]
    assert.match(fetch.run, /set -euo pipefail/u)
    assert.match(fetch.run, /git fetch --no-tags --depth=1 origin "\$\{SEMANTIC_ROUTE_POLICY_BASE\}"/u)
    assert.match(fetch.run, /\+refs\/heads\/main:refs\/remotes\/origin\/main/u)
    assert.match(fetch.run, /git rev-parse --verify "\$\{SEMANTIC_ROUTE_POLICY_BASE\}\^\{commit\}"/u)
    assert.equal(fetch['continue-on-error'], undefined)
    assert.equal(job.steps[consumerIndex].env, undefined, `${name}'s consumer must inherit the verified job environment`)
  }
})
