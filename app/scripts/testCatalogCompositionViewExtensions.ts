import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { validateCatalogCompositionViewExtensions } from './lib/catalogCompositionViewExtensions'

test('production catalog rejects each extension marker independently and admits declared units', (context) => {
  const repo = mkdtempSync(join(tmpdir(), 'catalog-composition-views-'))
  context.after(() => rmSync(repo, { recursive: true, force: true }))

  const allowLegacy = { viewFormatVersion: '1.2', rootNodes: [] }
  // View format 1.4 (and a 1.3 header) without an extension: learning units before E1b.
  const declaredUnits = {
    $schema: 'https://skillpilot.com/schemas/composition-view/v1.4/composition-view.schema.json',
    viewFormatVersion: '1.4', electionGroups: [], learningUnitCoverage: 'partial',
    rootNodes: [{ kind: 'structure', id: 'unit', learningUnit: { promise: 'p', promiseEn: 'p', revision: '2026-12-01-v1' }, children: [] }],
  }
  const extensionHeader = { $schema: 'https://skillpilot.com/schemas/composition-view/v1.3/composition-view.schema.json',
    viewFormatVersion: '1.3', electionGroups: [], rootNodes: [] }
  const fixtures = {
    'groups.view.json': { ...allowLegacy, electionGroups: [{ id: 'g' }] },
    'groups-14.view.json': { ...declaredUnits, electionGroups: [{ id: 'g' }] },
    'nested.view.json': { ...allowLegacy, rootNodes: [{ children: [{ extension: null }] }] },
    'nested-14.view.json': { ...declaredUnits, rootNodes: [{ ...declaredUnits.rootNodes[0], extension: { id: 'x' } }] },
    'history.view.json': { ...allowLegacy, historicalAssessmentPlacements: null },
  }
  const curricula = join(repo, 'curricula')
  const nestedViews = join(curricula, 'DE', 'another-course', 'nested')
  const examples = join(repo, 'contracts', 'examples')
  mkdirSync(nestedViews, { recursive: true })
  mkdirSync(examples, { recursive: true })
  writeFileSync(join(nestedViews, 'legacy.view.json'), JSON.stringify(allowLegacy))
  writeFileSync(join(nestedViews, 'units.view.json'), JSON.stringify(declaredUnits))
  writeFileSync(join(nestedViews, 'header.view.json'), JSON.stringify(extensionHeader))
  for (const [name, fixture] of Object.entries(fixtures)) {
    writeFileSync(join(examples, name), JSON.stringify(fixture))
  }

  assert.doesNotThrow(() => validateCatalogCompositionViewExtensions(curricula))

  for (const [name, fixture] of Object.entries(fixtures)) {
    writeFileSync(join(nestedViews, name), JSON.stringify(fixture))
  }
  assert.throws(() => validateCatalogCompositionViewExtensions(curricula), (error: unknown) => {
    assert.ok(error instanceof Error)
    assert.match(error.message, /unfiltered view/)
    assert.match(error.message, /groups\.view\.json \(electionGroups\)/)
    assert.match(error.message, /groups-14\.view\.json \(electionGroups\)/)
    assert.match(error.message, /nested\.view\.json \(extension\)/)
    assert.match(error.message, /nested-14\.view\.json \(extension\)/)
    assert.match(error.message, /history\.view\.json \(historicalAssessmentPlacements\)/)
    assert.doesNotMatch(error.message, /units\.view\.json|header\.view\.json|legacy\.view\.json/)
    return true
  })
})
