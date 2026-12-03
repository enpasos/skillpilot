import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import { chromium } from 'playwright'
import { startViteTestServer } from './viteTestServer'
import { curriculumQualityStatuses, getCurriculumQualityCopy, maturityOrder } from '../src/utils/curriculumQualityPresentation'

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const server = await startViteTestServer(appRoot, 'scripts/fixtures/curriculumQualityTrafficLightUi.html', { plugins: [tailwindcss()] })
const browser = await chromium.launch({ headless: true, args: ['--disable-dev-shm-usage', '--no-sandbox'] })
try {
  for (const language of ['de', 'en'] as const) for (const theme of ['light', 'dark'] as const) {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 } })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.addInitScript(({ language, theme }) => {
      localStorage.setItem('skillpilot_lang', language); localStorage.setItem('skillpilot_theme', theme)
    }, { language, theme })
    await page.goto(`${server.baseUrl}/scripts/fixtures/curriculumQualityTrafficLightUi.html`)
    const fixture = page.getByTestId('quality-filter-fixture')
    const copy = getCurriculumQualityCopy(language)
    await fixture.getByRole('button', { name: copy.filterOptions.all, exact: true }).waitFor()
    assert.equal(await fixture.getByRole('button', { name: copy.filterOptions.all, exact: true }).getAttribute('aria-pressed'), 'true')
    const options = () => fixture.locator('select option').evaluateAll((nodes) => nodes.map((n) => (n as HTMLOptionElement).value).filter(Boolean))
    assert.deepEqual((await options()).sort(), [...curriculumQualityStatuses, 'unknown'].sort())
    for (const status of curriculumQualityStatuses) {
      const button = fixture.getByRole('button', { name: copy.filterOptions[status], exact: true })
      await button.click()
      assert.equal(await button.getAttribute('aria-pressed'), 'true')
      const atLeast = curriculumQualityStatuses.slice(curriculumQualityStatuses.indexOf(status))
      assert.deepEqual((await options()).sort(), [...atLeast, 'unknown'].sort(),
        'the chosen step and every later server status match; the current unknown selection remains')
      assert.equal(await fixture.locator('select').inputValue(), 'unknown')
    }
    await fixture.getByRole('button', { name: copy.filterOptions.all, exact: true }).click()
    const legend = page.getByTestId('quality-legend')
    assert.equal(await legend.locator('[data-maturity]').count(), 8)
    const styles = await legend.locator('[data-maturity]').evaluateAll((nodes) => nodes.map((node) => ({
      level: node.getAttribute('data-maturity'), background: getComputedStyle(node).backgroundColor,
      label: node.getAttribute('aria-label'), color: getComputedStyle(node).color,
    })))
    assert.equal(new Set(styles.map((style) => style.background)).size, 8, `${theme}: eight actual rendered shades`)
    for (const [index, style] of styles.entries()) {
      assert.equal(style.level, maturityOrder[index]); assert(style.label?.includes(maturityOrder[index]))
      assert.notEqual(style.background, 'rgba(0, 0, 0, 0)')
    }
    for (const status of curriculumQualityStatuses) assert(await page.getByTestId('quality-statuses').getByText(copy.statusLabels[status], { exact: true }).isVisible())
    assert.equal(await page.getByTestId('single-curriculum-fixture').locator('select').inputValue(), 'experimental')
    assert.deepEqual(errors, [])
    if (language === 'de') {
      mkdirSync('../tmp/issue49', { recursive: true })
      await page.screenshot({ path: `../tmp/issue49/quality-presentation-${theme}.png`, fullPage: true })
    }
    await page.close()
  }

  for (const language of ['de', 'en'] as const) {
    const page = await browser.newPage({ viewport: { width: 375, height: 900 } })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.addInitScript((language) => {
      localStorage.setItem('skillpilot_lang', language)
      localStorage.setItem('skillpilot_theme', 'light')
    }, language)
    await page.goto(`${server.baseUrl}/scripts/fixtures/curriculumQualityTrafficLightUi.html`)
    const fixture = page.getByTestId('quality-recovery-fixture')
    const dropdown = fixture.getByTestId('quality-recovery-dropdown')
    const copy = getCurriculumQualityCopy(language)
    const unavailableText = language === 'de'
      ? 'QS-Status derzeit nicht verfügbar. Alle Curricula dieser Kategorie werden angezeigt.'
      : 'QA status is currently unavailable. All curricula in this category are shown.'
    const noMatchesText = language === 'de'
      ? 'Keine Curricula mit mindestens diesem QS-Status in dieser Kategorie. Ein niedrigerer Status oder „Alle“ zeigt weitere.'
      : 'No curricula with at least this QA status in this category. A lower status or “All” shows more.'
    const options = () => dropdown.locator('select option').evaluateAll((nodes) => (
      nodes.map((node) => (node as HTMLOptionElement).value).filter(Boolean).sort()
    ))
    const allButton = dropdown.getByRole('button', { name: copy.filterOptions.all, exact: true })
    const humanButton = dropdown.getByRole('button', { name: copy.filterOptions.human_trial_in_progress, exact: true })
    await humanButton.waitFor()
    assert.equal(await humanButton.isEnabled(), true, 'valid subject-level QA alone makes the category filter available')
    assert.equal(await humanButton.getAttribute('aria-pressed'), 'true')
    assert.deepEqual(await options(), ['subject-status', 'unknown'], 'the subject-level human trial matches and the selected unknown curriculum remains')
    assert.equal(await dropdown.getByText(unavailableText, { exact: true }).count(), 0)

    await fixture.getByRole('button', { name: 'Simulate QA outage', exact: true }).click()
    const unavailable = dropdown.getByRole('status').filter({ hasText: unavailableText })
    await unavailable.waitFor()
    assert.deepEqual(await options(), ['subject-status', 'unknown', 'unreviewed-school'], 'valid QA in another category or hidden views does not suppress the visible category fallback')
    assert.equal(await allButton.getAttribute('aria-pressed'), 'true', 'the displayed filter falls back to All')
    assert.equal(await allButton.isEnabled(), true, 'All remains available for explicitly changing the parent filter')
    for (const status of curriculumQualityStatuses) {
      const button = dropdown.getByRole('button', { name: copy.filterOptions[status], exact: true })
      assert.equal(await button.isDisabled(), true, `unavailable evidence disables ${status}`)
      assert.equal(await button.getAttribute('aria-pressed'), 'false', `unavailable evidence must not imply ${status}`)
    }
    assert.equal(await dropdown.locator('select').inputValue(), 'unknown', 'the existing curriculum selection survives the outage')
    assert.equal(await fixture.getByTestId('quality-recovery-selection').textContent(), 'unknown')
    await fixture.getByRole('button', { name: 'Clear selection', exact: true }).click()
    assert.equal(await dropdown.locator('select').inputValue(), '', 'the screenshot case has no current curriculum selected')
    assert.deepEqual(await options(), ['subject-status', 'unknown', 'unreviewed-school'], 'missing QA still shows all school options with no selected ID to preserve')
    await dropdown.locator('select').selectOption('unknown')
    assert.equal(await fixture.getByTestId('quality-recovery-selection').textContent(), 'unknown')
    assert.equal(await dropdown.getByText(noMatchesText, { exact: true }).count(), 0, 'unknown QA is distinguished from a valid filter with no matches')
    const geometry = await dropdown.evaluate((element) => ({
      left: element.getBoundingClientRect().left,
      right: element.getBoundingClientRect().right,
      scroll: element.scrollWidth,
      client: element.clientWidth,
    }))
    assert(geometry.left >= 0 && geometry.right <= 375 && geometry.scroll <= geometry.client, `${language} unavailable notice and filter fit at 375px`)

    await fixture.getByRole('button', { name: 'Restore QA data', exact: true }).click()
    await unavailable.waitFor({ state: 'hidden' })
    assert.equal(await humanButton.isEnabled(), true)
    assert.equal(await humanButton.getAttribute('aria-pressed'), 'true', 'recovery restores the previously requested human-trial filter')
    assert.equal(await allButton.getAttribute('aria-pressed'), 'false')
    assert.deepEqual(await options(), ['subject-status', 'unknown'], 'recovered subject QA filters the school category again')
    assert.equal(await dropdown.locator('select').inputValue(), 'unknown', 'recovery preserves the existing curriculum selection')

    await dropdown.getByRole('button', { name: copy.filterOptions.human_trial_completed, exact: true }).click()
    await dropdown.getByRole('status').filter({ hasText: noMatchesText }).waitFor()
    assert.deepEqual(await options(), ['unknown'], 'a hidden human-tested view is not a filter match; the selected curriculum remains')
    assert.equal(await dropdown.locator('select').inputValue(), 'unknown')
    assert.equal(await fixture.getByTestId('quality-recovery-selection').textContent(), 'unknown')
    assert.equal(await dropdown.getByText(unavailableText, { exact: true }).count(), 0, 'valid evidence with no match is not an outage')
    assert.equal(await humanButton.isEnabled(), true, 'a zero-match filter leaves the valid status filters available')
    assert.deepEqual(errors, [], `${language} outage and recovery cause no uncaught browser errors`)
    await page.close()
  }

  // The preset of the learning start in each category (Product Owner, 3 December 2026): of the
  // university offers only the machine-checked course is offered; the experimental ones follow
  // a lower step, and a category without any machine-checked curriculum says how to see more.
  {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 } })
    await page.addInitScript(() => {
      localStorage.setItem('skillpilot_lang', 'de'); localStorage.setItem('skillpilot_theme', 'light')
    })
    await page.goto(`${server.baseUrl}/scripts/fixtures/curriculumQualityTrafficLightUi.html`)
    const fixture = page.getByTestId('quality-preset-fixture')
    const options = () => fixture.locator('select option').evaluateAll((nodes) => (
      nodes.map((node) => (node as HTMLOptionElement).value).filter(Boolean).sort()
    ))
    const pressed = (name: string) => fixture.getByRole('button', { name, exact: true }).getAttribute('aria-pressed')
    const noMatches = fixture.getByRole('status').filter({
      hasText: 'Keine Curricula mit mindestens diesem QS-Status in dieser Kategorie. Ein niedrigerer Status oder „Alle“ zeigt weitere.',
    })
    await fixture.getByRole('button', { name: 'Maschinelle QS', exact: true }).waitFor()
    assert.equal(await pressed('Maschinelle QS'), 'true', 'the learning start presets automated QA')
    assert.deepEqual(await options(), ['preset-school'])

    await fixture.getByRole('button', { name: 'Universität & Hochschule', exact: true }).click()
    assert.equal(await pressed('Maschinelle QS'), 'true', 'the preset holds in the university category')
    assert.deepEqual(await options(), ['preset-course'], 'only the machine-checked course is offered at first')
    assert.equal(await fixture.getByTestId('quality-preset-selection').textContent(), '',
      'the one course left by the filter is offered, not chosen for the learner')
    assert.equal(await noMatches.count(), 0)
    await fixture.getByRole('button', { name: 'Experimentell', exact: true }).click()
    assert.deepEqual(await options(), ['preset-bachelor', 'preset-course', 'preset-old-courses'],
      'the experimental university offers follow one step lower')
    await fixture.getByRole('button', { name: 'Maschinelle QS', exact: true }).click()

    await fixture.getByRole('button', { name: 'Sprachen & Weiterbildung', exact: true }).click()
    await noMatches.waitFor()
    assert.deepEqual(await options(), [], 'an experimental language is not offered under the preset')
    await fixture.getByRole('button', { name: 'Experimentell', exact: true }).click()
    assert.deepEqual(await options(), ['preset-language'])
    await page.close()
  }

  const page = await browser.newPage()
  await page.addInitScript(() => localStorage.setItem('skillpilot_lang', 'de'))
  const rows = [{ landscapeId: 'math', title: 'Mathematik', maturity: 'M6', complete: 472 }, { landscapeId: 'physics', title: 'Physik', maturity: 'M7', complete: 478 }]
  await page.route('**/__quality-dashboard/status', (route) => route.fulfill({ json: {
    path: 'fixture.json', status: { schemaVersion: 1, rulesVersion: 'fixture', generatedAt: '2026-09-22T00:00:00Z', generatedBy: 'fixture',
      ruleCatalog: [{ id: 'CQR-303', label: 'Vertiefte QS', category: 'QA', maturityTarget: 'M7', description: 'Five gates' }],
      summary: { curricula: 2, maturity: { M6: 1, M7: 1 }, ruleStatus: { pass: 1, warn: 1, fail: 0, not_configured: 0 } },
      curricula: rows.map((row) => ({ ...row, path: `${row.landscapeId}.json`, goals: 478, atomicGoals: 478, clusterGoals: 0, scopes: [],
        rules: [{ id: 'CQR-303', status: row.complete === 478 ? 'pass' : 'warn', summary: 'Five gates', metrics: { expectedGoals: 478, strictComplete: row.complete, remaining: 478 - row.complete } }],
      })),
    },
  } }))
  let publicAvailable = true
  await page.route('**/api/ui/curricula', (route) => publicAvailable ? route.fulfill({ json: { curricula: [{ curriculumId: 'overview', qualityStatus: null, subjectQuality: [
    { landscapeId: 'math', qualityStatus: 'human_trial_in_progress', humanTrial: { state: 'in_progress', scopeLabel: 'Hessen Sek II', scopeCoverage: 'partial', requiredGoals: 10, practicedGoals: 3 } },
    { landscapeId: 'physics', qualityStatus: 'machine_qa' },
  ] }] } }) : route.fulfill({ status: 503, json: {} }))
  await page.goto(`${server.baseUrl}/scripts/fixtures/curriculumQualityTrafficLightUi.html?dashboard`)
  const progress = page.getByTestId('curriculum-deep-quality-progress')
  await progress.waitFor()
  assert((await progress.textContent())?.includes('472 von 478'))
  assert(await page.locator('tbody tr').filter({ hasText: 'Mathematik' }).getByText('Menschliche QS läuft', { exact: true }).isVisible())
  assert(await page.locator('tbody tr').filter({ hasText: 'Physik' }).getByText('Maschinelle QS', { exact: true }).isVisible(), 'M7 does not imply human testing')
  assert(await page.getByText('Hessen Sek II · Teilumfang', { exact: true }).isVisible())
  publicAvailable = false
  await page.getByRole('button', { name: 'Aktualisieren', exact: true }).click()
  await page.locator('tbody tr').filter({ hasText: 'Physik' }).getByText('Prüfstand nicht verfügbar', { exact: true }).waitFor()
  assert.equal(await page.getByText('Maschinelle QS', { exact: true }).count(), 0, 'failed refresh withdraws stale trial/QA claims')
  await page.close()
} finally {
  await browser.close(); await server.close()
}
console.log('curriculum quality filters, themes, labels and dashboard UI tests passed')
