import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(scriptDir, '..')
const inventoryPath = path.join(
  repoRoot,
  'docs/legal/ai-transparency-inventory.json',
)
const canonicalDir = path.join(
  repoRoot,
  'curricula/DE/Gymnasium/canonical',
)
const memoryDeckDir = path.join(
  repoRoot,
  'curricula/DE/Gymnasium/memory-decks',
)
const imageExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const audioExtensions = new Set(['.m4a', '.mp3', '.ogg', '.wav'])
const failures = []
const emitLayerAPatch = process.argv.length === 3
  && process.argv[2] === '--emit-layer-a-patch'
if (process.argv.length > 2 && !emitLayerAPatch) {
  console.error('Usage: check_ai_transparency_inventory.mjs [--emit-layer-a-patch]')
  process.exit(2)
}
// Only measured, live Layer-A fields are eligible for an intentional refresh.
// Policies, provenance conclusions, other media hashes and review values stay bound.
const layerAFields = new Set([
  'goalVisualizations.byLandscapeFile',
  'canonicalLearningContent.cardRecordsByDeckFile',
])
const layerAObservations = new Map()
const layerADrift = new Set()

function repoPath(relativePath) {
  return path.join(repoRoot, relativePath)
}

function sha256(filePath) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(filePath))
    .digest('hex')
}

function aggregateDigest(relativePaths) {
  const digest = crypto.createHash('sha256')
  for (const relativePath of relativePaths) {
    const filePath = repoPath(relativePath)
    digest.update(`${relativePath}\0${sha256(filePath)}\n`)
  }
  return digest.digest('hex')
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable)
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right, 'en'))
        .map(([key, item]) => [key, stable(item)]),
    )
  }
  return value
}

function expectEqual(label, actual, expected) {
  if (JSON.stringify(stable(actual)) !== JSON.stringify(stable(expected))) {
    failures.push(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
  }
}

// A measured Layer-A table has one row per file and no totals: a line that every subject changes would be a merge
// conflict between any two open pull requests. The check prints the totals.
function expectRows(label, actual, expected = {}) {
  if (!layerAFields.has(label)) throw new Error(`${label} is no measured Layer-A table`)
  layerAObservations.set(label, actual)
  const before = failures.length
  for (const row of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
    const [measured, listed] = [actual[row], expected[row]]
    if ([measured, listed].every((value) => value !== null && typeof value === 'object')) {
      for (const field of new Set([...Object.keys(listed), ...Object.keys(measured)])) {
        expectEqual(`${label}.${row}.${field}`, measured[field], listed[field])
      }
    } else {
      expectEqual(`${label}.${row}`, measured, listed)
    }
  }
  failures.slice(before).forEach((message) => layerADrift.add(message))
}

function expectFile(relativePath) {
  const absolutePath = repoPath(relativePath)
  if (!fs.existsSync(absolutePath) || !fs.statSync(absolutePath).isFile()) {
    failures.push(`${relativePath}: expected a file`)
    return null
  }
  return absolutePath
}

function imageFileNames(relativeDir, namePattern = null) {
  const absoluteDir = repoPath(relativeDir)
  if (!fs.existsSync(absoluteDir) || !fs.statSync(absoluteDir).isDirectory()) {
    failures.push(`${relativeDir}: expected a directory`)
    return []
  }

  const pattern = namePattern === null ? null : new RegExp(namePattern, 'u')
  return fs.readdirSync(absoluteDir, { withFileTypes: true })
    .filter((entry) => (
      entry.isFile()
      && imageExtensions.has(path.extname(entry.name).toLowerCase())
      && (pattern === null || pattern.test(entry.name))
    ))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, 'en'))
}

function mediaPathsBelow(relativeDir, extensions) {
  const absoluteDir = repoPath(relativeDir)
  if (!fs.existsSync(absoluteDir) || !fs.statSync(absoluteDir).isDirectory()) {
    failures.push(`${relativeDir}: expected a directory`)
    return []
  }

  return fs.readdirSync(absoluteDir, { recursive: true })
    .filter((name) => extensions.has(path.extname(name).toLowerCase()))
    .map((name) => `${relativeDir}/${name}`)
    .sort((left, right) => left.localeCompare(right, 'en'))
}

function expectAudio(audio) {
  const filePath = expectFile(audio.path)
  if (filePath === null) return
  expectEqual(`${audio.path}.bytes`, fs.statSync(filePath).size, audio.bytes)
  expectEqual(`${audio.path}.sha256`, sha256(filePath), audio.sha256)

  for (const copyPath of audio.identicalRuntimeCopies ?? []) {
    const copy = expectFile(copyPath)
    if (copy !== null && sha256(copy) !== audio.sha256) {
      failures.push(`${copyPath}: does not match ${audio.path}`)
    }
  }
}

function hasC2paStructure(filePath) {
  const buffer = fs.readFileSync(filePath)
  const extension = path.extname(filePath).toLowerCase()

  if (extension === '.png') {
    return buffer.includes(Buffer.from('caBX', 'ascii'))
  }

  if (extension === '.jpg' || extension === '.jpeg') {
    return (
      buffer.includes(Buffer.from('c2pa', 'ascii'))
      && buffer.includes(Buffer.from('jumb', 'ascii'))
    )
  }

  return false
}

const inventoryText = fs.readFileSync(inventoryPath, 'utf8')
const inventory = JSON.parse(inventoryText)

if (inventory.schemaVersion !== 2) {
  failures.push(
    `schemaVersion: expected 2, got ${JSON.stringify(inventory.schemaVersion)}`,
  )
}

const canonicalFiles = fs.readdirSync(canonicalDir)
  .filter((name) => name.endsWith('.json'))
  .sort((left, right) => left.localeCompare(right, 'en'))

const visualizationRows = {}
for (const fileName of canonicalFiles) {
  const landscape = JSON.parse(
    fs.readFileSync(path.join(canonicalDir, fileName), 'utf8'),
  )
  const goals = Array.isArray(landscape.goals) ? landscape.goals : []
  const row = {
    canonicalGoalCount: goals.length,
    count: 0,
    fileExtensions: {},
    providerCounts: {},
    c2paDetected: 0,
    c2paNotDetectedUrls: [],
  }
  visualizationRows[fileName] = row
  // The English edition of an image is a file of its own. Its register names the tool and the reviewer of each one.
  const english = { count: 0, fileExtensions: {}, c2paDetected: 0 }

  for (const goal of goals) {
    for (const link of goal.resourceLinks ?? []) {
      if (link?.type !== 'goal-visualization') continue
      row.count += 1
      const provider = link.provider ?? '<missing>'
      row.providerCounts[provider] = (row.providerCounts[provider] ?? 0) + 1

      const extension = path.extname(link.url ?? '').toLowerCase().replace('.', '')
      row.fileExtensions[extension] = (row.fileExtensions[extension] ?? 0) + 1

      if (typeof link.url !== 'string' || !link.url.startsWith('/')) {
        failures.push(
          `goal ${goal.id}: invalid goal-visualization URL ${JSON.stringify(link.url)}`,
        )
        continue
      }

      const publicPath = expectFile(`app/public${link.url}`)
      const backendPath = expectFile(`backend/src/main/resources/static${link.url}`)
      if (publicPath === null) continue

      if (backendPath !== null && sha256(publicPath) !== sha256(backendPath)) {
        failures.push(`${link.url}: frontend and backend copies differ`)
      }

      if (hasC2paStructure(publicPath)) row.c2paDetected += 1
      else row.c2paNotDetectedUrls.push(link.url)

      if (typeof link.urlEn !== 'string') continue
      const englishPath = expectFile(`app/public${link.urlEn}`)
      if (englishPath === null) continue
      const englishExtension = path.extname(link.urlEn).toLowerCase().replace('.', '')
      english.count += 1
      english.fileExtensions[englishExtension] = (english.fileExtensions[englishExtension] ?? 0) + 1
      if (hasC2paStructure(englishPath)) english.c2paDetected += 1
    }
  }
  if (english.count > 0) row.englishEditions = english
  row.c2paNotDetectedUrls.sort((left, right) => left.localeCompare(right, 'en'))
}
expectRows(
  'goalVisualizations.byLandscapeFile',
  visualizationRows,
  inventory.artifactClasses.goalVisualizations.byLandscapeFile,
)

const cardRecordRows = {}
const uniqueCardIds = new Set()
for (const fileName of fs.readdirSync(memoryDeckDir).filter((name) => name.endsWith('.json'))) {
  const deck = JSON.parse(
    fs.readFileSync(path.join(memoryDeckDir, fileName), 'utf8'),
  )
  const cards = Array.isArray(deck.cards) ? deck.cards : []
  cardRecordRows[fileName] = cards.length
  cards.forEach((card) => uniqueCardIds.add(card.id))
}
expectRows(
  'canonicalLearningContent.cardRecordsByDeckFile',
  cardRecordRows,
  inventory.artifactClasses.canonicalLearningContent.cardRecordsByDeckFile,
)

for (const collection of inventory.artifactClasses.narrativeIllustrations.collections) {
  const sourceFiles = imageFileNames(collection.sourceDir, collection.namePattern)
  expectEqual(
    `narrativeIllustrations.${collection.id}.sourceFiles`,
    sourceFiles,
    collection.sourceFiles,
  )
  for (const runtimePath of collection.runtimeFiles) {
    expectFile(runtimePath)
  }
  if (
    sourceFiles.every((fileName) => (
      fs.existsSync(repoPath(`${collection.sourceDir}/${fileName}`))
    ))
  ) {
    expectEqual(
      `narrativeIllustrations.${collection.id}.sourceDigestSha256`,
      aggregateDigest(
        sourceFiles.map((fileName) => `${collection.sourceDir}/${fileName}`),
      ),
      collection.sourceDigestSha256,
    )
  }
  if (collection.runtimeFiles.every((runtimePath) => fs.existsSync(repoPath(runtimePath)))) {
    expectEqual(
      `narrativeIllustrations.${collection.id}.runtimeDigestSha256`,
      aggregateDigest(collection.runtimeFiles),
      collection.runtimeDigestSha256,
    )
  }
}

const whitepaperInventory = inventory.artifactClasses.whitepaperRasterFigures
const whitepaperSourceFiles = imageFileNames(whitepaperInventory.sourceDir)
const whitepaperRuntimeFiles = imageFileNames(whitepaperInventory.runtimeDir)
expectEqual(
  'whitepaperRasterFigures.sourceFiles',
  whitepaperSourceFiles,
  whitepaperInventory.sourceFiles,
)
expectEqual(
  'whitepaperRasterFigures.runtimeFiles',
  whitepaperRuntimeFiles,
  whitepaperInventory.sourceFiles,
)
if (whitepaperSourceFiles.length > 0) {
  expectEqual(
    'whitepaperRasterFigures.sourceDigestSha256',
    aggregateDigest(
      whitepaperSourceFiles.map(
        (fileName) => `${whitepaperInventory.sourceDir}/${fileName}`,
      ),
    ),
    whitepaperInventory.sourceDigestSha256,
  )
  // deploy_whitepaper.py copies these files verbatim. Only the originals are
  // reviewed. A separately pinned public copy could pass CI and fail on deploy.
  for (const name of whitepaperSourceFiles) {
    if (!whitepaperRuntimeFiles.includes(name)) continue // Reported by the file lists above.
    const source = `${whitepaperInventory.sourceDir}/${name}`
    const published = `${whitepaperInventory.runtimeDir}/${name}`
    if (!fs.readFileSync(repoPath(source)).equals(fs.readFileSync(repoPath(published)))) {
      failures.push(`${published} differs from ${source}. Run python3 scripts/deploy_whitepaper.py to refresh the web copies.`)
    }
  }
}

inventory.artifactClasses.podcastAudio.files.forEach(expectAudio)

const inventoriedFrontendAudio = inventory.artifactClasses.podcastAudio.files
  .map((audio) => audio.path)
  .filter((audioPath) => audioPath.startsWith('app/public/audio/'))
  .sort((left, right) => left.localeCompare(right, 'en'))
const inventoriedBackendAudio = inventory.artifactClasses.podcastAudio.files
  .flatMap((audio) => audio.identicalRuntimeCopies ?? [])
  .filter((audioPath) => (
    audioPath.startsWith('backend/src/main/resources/static/audio/')
  ))
  .sort((left, right) => left.localeCompare(right, 'en'))
expectEqual(
  'podcastAudio.frontendRuntimeFiles',
  mediaPathsBelow('app/public/audio', audioExtensions),
  inventoriedFrontendAudio,
)
expectEqual(
  'podcastAudio.backendRuntimeFiles',
  mediaPathsBelow('backend/src/main/resources/static/audio', audioExtensions),
  inventoriedBackendAudio,
)

// Every sound file below app/public/media belongs to a film with an entry. The entry agrees with the record beside the
// file and carries its review. testAiTransparencyUi.tsx compares the notice with the one that the film shows.
const films = inventory.artifactClasses.filmVoices.films
for (const { id, files, provenance, contextualReview } of films) {
  files.forEach(expectAudio)
  const recordPath = expectFile(provenance.recordFile)
  if (recordPath !== null) {
    const { recorded, narration } = JSON.parse(fs.readFileSync(recordPath, 'utf8'))
    expectEqual(`filmVoices.${id}.recordedOn`, recorded, provenance.recordedOn)
    expectEqual(`filmVoices.${id}.model`, narration.model, provenance.model)
    expectEqual(`filmVoices.${id}.voices`, narration.voices, provenance.voices)
  }
  for (const field of ['reviewerRole', 'decision', 'disclosureDe', 'disclosureEn']) {
    if (!contextualReview[field]) failures.push(`filmVoices.${id}.${field}: missing`)
  }
  if (!(contextualReview.reviewedOn >= provenance.recordedOn)) {
    failures.push(`filmVoices.${id}.reviewedOn: the take of ${provenance.recordedOn} has no later review`)
  }
}
const inventoriedFilmAudio = films.flatMap(({ files }) => files)
expectEqual(
  'filmVoices.files',
  mediaPathsBelow('app/public/media', audioExtensions),
  inventoriedFilmAudio
    .map((audio) => audio.path)
    .sort((left, right) => left.localeCompare(right, 'en')),
)

// This mode emits a reviewable patch, never writes it or runs during a build.
// Missing/mismatched copies, non-Layer-A hash drift and schema failures still block it.
const blockingFailures = emitLayerAPatch
  ? failures.filter((failure) => !layerADrift.has(failure))
  : failures
if (blockingFailures.length > 0) {
  console.error(
    `AI transparency inventory check failed with ${blockingFailures.length} issue(s):`,
  )
  blockingFailures.forEach((failure) => console.error(`- ${failure}`))
  process.exit(1)
}

if (emitLayerAPatch) {
  if (layerAObservations.size !== layerAFields.size) {
    throw new Error('Incomplete Layer-A inventory measurement; refusing a patch')
  }
  const updated = structuredClone(inventory)
  for (const [field, actual] of layerAObservations) {
    const keys = field.split('.')
    const parent = keys.slice(0, -1)
      .reduce((value, key) => value[key], updated.artifactClasses)
    const key = keys.at(-1)
    // Do not reorder already equal fields or refresh unrelated snapshot metadata.
    if (JSON.stringify(stable(parent[key])) !== JSON.stringify(stable(actual))) {
      parent[key] = stable(actual)
    }
  }
  const lines = ['*** Begin Patch']
  if (layerADrift.size > 0) {
    lines.push(
      '*** Update File: docs/legal/ai-transparency-inventory.json',
      '@@',
      ...inventoryText.replace(/\n$/u, '').split('\n').map((line) => `-${line}`),
      ...JSON.stringify(updated, null, 2).split('\n').map((line) => `+${line}`),
    )
  }
  lines.push('*** End Patch')
  console.error(`Layer-A inventory patch: ${layerADrift.size} measured field(s); not applied. Review before applying, then rerun the normal check.`)
  await new Promise((resolve, reject) => {
    process.stdout.write(`${lines.join('\n')}\n`, (error) => error ? reject(error) : resolve())
  })
  process.exit(0)
}

const total = (values) => values.reduce((sum, value) => sum + value, 0)
const subjectRows = Object.values(visualizationRows)
console.log(
  `AI transparency inventory check passed: ${total(subjectRows.map((row) => row.canonicalGoalCount))} canonical goals, `
  + `${total(subjectRows.map((row) => row.count))} visualizations, `
  + `${total(subjectRows.map((row) => row.c2paDetected))} with C2PA container markers, `
  + `${total(subjectRows.map((row) => row.englishEditions?.count ?? 0))} English editions, `
  + `${new Set([
    ...inventory.artifactClasses.narrativeIllustrations.collections
      .flatMap((collection) => collection.runtimeFiles),
    ...inventory.artifactClasses.whitepaperRasterFigures.sourceFiles
      .map((fileName) => (
        `${inventory.artifactClasses.whitepaperRasterFigures.runtimeDir}/${fileName}`
      )),
  ]).size} other bound runtime images, `
  + `${total(Object.values(cardRecordRows))} localized card records with ${uniqueCardIds.size} card IDs, `
  + `${inventory.artifactClasses.podcastAudio.files.length + inventoriedFilmAudio.length} bound audio files.`,
)
