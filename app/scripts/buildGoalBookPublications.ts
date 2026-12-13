import { execFile } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, readFile, realpath, rm, rmdir, writeFile } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import {
  GOAL_BOOK_PUBLICATION_REGISTRY,
  goalBookModelUrl,
  goalBookPdfUrl,
  goalBookRenderManifestUrl,
  type GoalBookPublicationDefinition,
} from '../src/utils/goalBookPublicationRegistry'
import { MAX_GOAL_BOOK_ORIGINAL_SOURCES_BYTES, parseGoalBookOriginalSources } from '../src/utils/goalBookOriginalSources'
import {
  goalBookPublicationPaths,
  parseGoalBookPublicationIndex,
  type GoalBookPublicationPaths,
  verifyGoalBookSourceAtlasInputs,
  verifyPublishedGoalBook,
  type GoalBookPublicationIndex,
} from './checkGoalBookPublication'
import {
  GOAL_BOOK_EDITION,
  GOAL_BOOK_UNIT_CHAPTERS_EDITION,
  type GoalBookModel,
  type GoalBookUnitChaptersModel,
} from './goalBookModel'
import {
  goalBookPublicationOriginalSources,
  loadGoalBookPublicationModel,
  renderGoalBookPublicationPdf,
} from './goalBookEditions'
import {
  loadVerifiedPrerequisiteReductionContext,
  type VerifiedPrerequisiteReductionContext,
} from './prerequisiteReductionProof'
import { serializeGoalBookOriginalSources } from './goalBookOriginalSources'
import { goalBookChromiumExecutablePath, writeGoalBookRenderManifest } from './goalBookRenderer'
import { stableGoalBookJson } from './goalBookModel'
import {
  GOAL_BOOK_BUILD_CACHE_FILE,
  goalBookBuildCacheMatches,
  hashGoalBookBuildBytes,
  hashGoalBookBuildFile,
  promoteGoalBookBuildDirectory,
  readGoalBookBuildCache,
  type GoalBookBuildCache,
} from './goalBookBuildCache'

const APP_ROOT = fileURLToPath(new URL('../', import.meta.url))
const REPOSITORY_ROOT = resolve(APP_ROOT, '..')
const DEFAULT_PUBLIC_ROOT = resolve(APP_ROOT, 'public')
const DEFAULT_OUTPUT_DIRECTORY = resolve(DEFAULT_PUBLIC_ROOT, 'lernzielbuch')
const FEEDBACK_BASE_URL = 'https://skillpilot.com/lernziel-feedback'
const execFileAsync = promisify(execFile)
const serialize = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`

export type GoalBookPublicationsBuildOptions = {
  prerequisiteReductionContext?: VerifiedPrerequisiteReductionContext
  force?: boolean
  outputDirectory?: string
  chromiumExecutablePath?: string
}

/**
 * A rendered PDF without the time it was made: the dates Chromium writes and the outline marker's
 * digest of the dated bytes become zeros of the same length. Everything else stays byte for byte.
 */
export const goalBookPdfWithoutGenerationTime = (pdf: Uint8Array): Buffer => Buffer.from(Buffer.from(pdf).toString('latin1')
  .replace(/(\/(?:CreationDate|ModDate) ?\(D:)([^)]*)\)/gu, (_match, head: string, date: string) => `${head}${date.replace(/[0-9]/gu, '0')})`)
  .replace(/( source-sha256=)[0-9a-f]{64}/gu, `$1${'0'.repeat(64)}`), 'latin1')

const withoutArtifactDigest = (manifestBytes: string): string => {
  const { artifactSha256: _artifactSha256, ...rest } = JSON.parse(manifestBytes) as Record<string, unknown>
  void _artifactSha256
  return stableGoalBookJson(rest)
}

/**
 * Carries a released book's PDF and render manifest forward when a fresh render of the same model and
 * original sources differs from them only in its generation time, so a rebuild keeps the bytes of an
 * unchanged book. The publication gate then verifies the carried artifacts like any other.
 */
export const carryForwardReleasedGoalBookPdf = async (
  released: Pick<GoalBookPublicationPaths, 'modelPath' | 'originalSourcesPath' | 'pdfPath' | 'renderManifestPath'>,
  staged: Pick<GoalBookPublicationPaths, 'modelPath' | 'originalSourcesPath' | 'pdfPath' | 'renderManifestPath'>,
): Promise<boolean> => {
  let releasedFiles: Buffer[]
  try {
    releasedFiles = await Promise.all([released.modelPath, released.originalSourcesPath, released.pdfPath,
      released.renderManifestPath].map((path) => readFile(path)))
  } catch {
    return false
  }
  const [releasedModel, releasedSources, releasedPdf, releasedManifest] = releasedFiles
  const [stagedModel, stagedSources, stagedPdf, stagedManifest] = await Promise.all([staged.modelPath,
    staged.originalSourcesPath, staged.pdfPath, staged.renderManifestPath].map((path) => readFile(path)))
  try {
    if (!releasedModel.equals(stagedModel) || !releasedSources.equals(stagedSources)
      || !goalBookPdfWithoutGenerationTime(releasedPdf).equals(goalBookPdfWithoutGenerationTime(stagedPdf))
      || withoutArtifactDigest(releasedManifest.toString('utf8')) !== withoutArtifactDigest(stagedManifest.toString('utf8'))
      || JSON.parse(releasedManifest.toString('utf8')).artifactSha256 !== hashGoalBookBuildBytes(releasedPdf)) return false
  } catch {
    return false
  }
  await writeFile(staged.pdfPath, releasedPdf)
  await writeFile(staged.renderManifestPath, releasedManifest)
  return true
}

export const goalBookBuildArtifactNames = (definition: GoalBookPublicationDefinition): string[] => [
  `${definition.artifactStem}.book-model.json`,
  `${definition.artifactStem}.original-sources.json`,
  `${definition.artifactStem}.pdf`,
  `${definition.artifactStem}.pdf.render-manifest.json`,
]

const publicationFilenames = (): string[] => [
  ...GOAL_BOOK_PUBLICATION_REGISTRY.flatMap(goalBookBuildArtifactNames),
  'index.json',
  GOAL_BOOK_BUILD_CACHE_FILE,
]

type GoalBookPrintFontMatch = {
  family: string
  style: string
  weight: number
  slant: number
}

type GoalBookPrintFontResolver = (family: string, style: string) => Promise<GoalBookPrintFontMatch>

const GOAL_BOOK_PRINT_FONT_FAMILIES = [
  { requested: 'Arial', required: 'Liberation Sans' },
  { requested: 'Courier New', required: 'Liberation Mono' },
] as const

// Fontconfig's FC_WEIGHT_REGULAR/BOLD and FC_SLANT_ROMAN/ITALIC values. Checking
// faces prevents a missing bold/italic file from silently resolving to Regular.
const GOAL_BOOK_PRINT_FONT_FACES = [
  { style: 'Regular', weight: 80, slant: 0 },
  { style: 'Bold', weight: 200, slant: 0 },
  { style: 'Italic', weight: 80, slant: 100 },
  { style: 'Bold Italic', weight: 200, slant: 100 },
] as const

const PRINT_FONT_INSTALL_HINT = 'Install the reviewed print fonts: Ubuntu/Debian: sudo apt-get install fonts-liberation fontconfig; Rocky/RHEL/Fedora: sudo dnf install liberation-sans-fonts liberation-mono-fonts fontconfig. Then run fc-cache -f and retry. If these fonts are installed, check fontconfig overrides; the requested families must resolve to Liberation Sans and Liberation Mono.'

const resolveGoalBookPrintFont: GoalBookPrintFontResolver = async (family, style) => {
  const { stdout } = await execFileAsync('fc-match', [
    '--format', '%{family}\t%{style}\t%{weight}\t%{slant}\n', `${family}:style=${style}`,
  ])
  const [matchedFamily, matchedStyle, weight, slant] = stdout.trim().split('\t')
  return { family: matchedFamily, style: matchedStyle, weight: Number(weight), slant: Number(slant) }
}

/** Fail before rendering instead of silently changing the reviewed page geometry. */
export const verifyGoalBookPrintFonts = async (
  resolveFont: GoalBookPrintFontResolver = resolveGoalBookPrintFont,
): Promise<void> => {
  for (const { requested, required } of GOAL_BOOK_PRINT_FONT_FAMILIES) {
    for (const face of GOAL_BOOK_PRINT_FONT_FACES) {
      let actual: GoalBookPrintFontMatch
      try {
        actual = await resolveFont(requested, face.style)
      } catch (error) {
        throw new Error(`Goal-book print font preflight failed for ${requested} (${face.style}): ${error instanceof Error ? error.message : String(error)}. ${PRINT_FONT_INSTALL_HINT}`)
      }
      if (actual.family !== required || actual.weight !== face.weight || actual.slant !== face.slant) {
        throw new Error(`Goal-book print font mismatch: ${requested} (${face.style}) resolved to ${actual.family || '(missing family)'} (${actual.style || '(missing face)'}, weight=${actual.weight}, slant=${actual.slant}); expected ${required} (${face.style}, weight=${face.weight}, slant=${face.slant}). ${PRINT_FONT_INSTALL_HINT}`)
      }
    }
  }
}

/** The build code every book depends on. */
const GOAL_BOOK_SHARED_CODE_PATHS = [
  'scripts/buildGoalBookPublications.ts',
  'scripts/goalBookBuildCache.ts',
  'scripts/goalBookEditions.ts',
  'scripts/goalBookModel.ts',
  'scripts/goalBookOriginalSources.ts',
  'scripts/checkGoalBookPublication.ts',
  'src/utils/goalBookPublicationRegistry.ts',
  'package-lock.json',
] as const

/** The rendering code of each edition: a change to one edition's renderer re-renders only its books. */
const GOAL_BOOK_RENDERER_CODE_PATHS: Record<string, readonly string[]> = {
  [GOAL_BOOK_EDITION]: [
    'scripts/goalBookRenderer.ts',
    '../contracts/goal-book/v1/goal-book-render-manifest-v2.schema.json',
  ],
  // The unit renderer reuses the view-based renderer's styles, outline and browser launch.
  [GOAL_BOOK_UNIT_CHAPTERS_EDITION]: [
    'scripts/goalBookRenderer.ts',
    'scripts/goalBookUnitRenderer.ts',
    'src/components/MathText.tsx',
    'src/utils/mathSegments.ts',
    'src/utils/goalBookLinks.ts',
    'src/utils/goalBookPlainText.ts',
    '../contracts/goal-book/v1/goal-book-render-manifest-v3.schema.json',
  ],
}

const missingRendererCode = (edition: string): never => {
  throw new Error(`No renderer code inputs for goal-book edition ${edition}`)
}

const goalBookRendererCodeDigests = async (): Promise<Record<string, string>> => Object.fromEntries(await Promise.all(
  Object.entries(GOAL_BOOK_RENDERER_CODE_PATHS).map(async ([edition, paths]) => [edition, hashGoalBookBuildBytes(serialize(
    await Promise.all(paths.map(async (path) => [path, await hashGoalBookBuildFile(resolve(APP_ROOT, path))])),
  ))]),
))

/** All effective data are in the rebuilt model/source index; also bind rendering code and tools. */
const renderEnvironmentDigest = async (chromiumExecutablePath: string): Promise<string> => {
  await verifyGoalBookPrintFonts()
  console.log('Goal-book print fonts verified: Arial -> Liberation Sans; Courier New -> Liberation Mono (Regular, Bold, Italic, Bold Italic)')
  const code = await Promise.all(GOAL_BOOK_SHARED_CODE_PATHS.map(async (path) => [path, await hashGoalBookBuildFile(resolve(APP_ROOT, path))]))
  let fontList: string
  try {
    fontList = (await execFileAsync('fc-list', ['--format', '%{file}\n'], { maxBuffer: 8 * 1024 * 1024 })).stdout
  } catch (error) {
    throw new Error(`Goal-book builds require fontconfig (fc-list): ${error instanceof Error ? error.message : String(error)}`)
  }
  const fontPaths = [...new Set(fontList.split('\n').filter(Boolean))].sort()
  if (!fontPaths.length) throw new Error('Goal-book builds require installed system fonts')
  const fontDigests = new Map<string, string>()
  for (const path of fontPaths) fontDigests.set(path, await hashGoalBookBuildFile(await realpath(path)))
  // Same font bytes with different fontconfig preferences can produce different layout.
  // Bind ordered fallback choices, without making CI cache keys depend on home paths.
  const fontPreferences = []
  for (const family of ['Arial', 'Helvetica', 'sans-serif', 'Courier New', 'Courier', 'monospace']) {
    for (const style of ['regular', 'bold']) {
      const { stdout } = await execFileAsync('fc-match', ['-s', '--format', '%{file}\t%{index}\n', `${family}:style=${style}`])
      const preferences = []
      for (const line of stdout.trimEnd().split('\n')) {
        const [path, index] = line.split('\t')
        if (!path) throw new Error(`No installed fallback font for ${family}`)
        preferences.push([fontDigests.get(path) ?? await hashGoalBookBuildFile(await realpath(path)), index])
      }
      fontPreferences.push([family, style, preferences])
    }
  }
  const tools = await Promise.all(['pdfinfo', 'pdftohtml'].map(async (command) => {
    const { stdout, stderr } = await execFileAsync(command, ['-v'])
    return [command, stdout + stderr]
  }))
  return hashGoalBookBuildBytes(serialize({
    code, fonts: [...fontDigests.values()].sort(), fontPreferences, tools,
    chromium: await hashGoalBookBuildFile(await realpath(chromiumExecutablePath)),
    node: process.version, platform: process.platform, arch: process.arch,
    feedbackBaseUrl: FEEDBACK_BASE_URL, printDerivativeProfile: 'bounded-atlas',
  }))
}

const publicationIndexEntry = async (
  definition: GoalBookPublicationDefinition,
  model: GoalBookModel | GoalBookUnitChaptersModel,
  publicationDirectory: string,
): Promise<GoalBookPublicationIndex['books'][number]> => {
  const paths = goalBookPublicationPaths(definition, publicationDirectory)
  return {
    bookId: model.book.id,
    title: model.book.title,
    locale: model.book.locale,
    publicationMode: model.book.publicationMode,
    pageCount: model.pages.length,
    model: {
      url: goalBookModelUrl(definition),
      sha256: await hashGoalBookBuildFile(paths.modelPath),
      modelDigest: model.digest,
    },
    pdf: {
      url: goalBookPdfUrl(definition),
      sha256: await hashGoalBookBuildFile(paths.pdfPath),
      renderManifestUrl: goalBookRenderManifestUrl(definition),
      renderManifestSha256: await hashGoalBookBuildFile(paths.renderManifestPath),
    },
  }
}

export const buildGoalBookPublications = async (options: GoalBookPublicationsBuildOptions = {}) => {
  const outputDirectory = resolve(options.outputDirectory ?? DEFAULT_OUTPUT_DIRECTORY)
  if ([REPOSITORY_ROOT, APP_ROOT, DEFAULT_PUBLIC_ROOT, resolve('/')].includes(outputDirectory)) {
    throw new Error('Goal-book output must be a dedicated generated publication directory')
  }
  // One browser for rendering and for the publication check that re-measures the layout.
  const executablePath = await goalBookChromiumExecutablePath(options.chromiumExecutablePath)
  const lockPath = join(dirname(outputDirectory), `.${basename(outputDirectory)}.build-lock`)
  await mkdir(dirname(outputDirectory), { recursive: true })
  try {
    await mkdir(lockPath)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
      throw new Error(`Another goal-book build holds ${lockPath}; do not run publication builds concurrently. If a previous build crashed, remove only this empty lock directory after confirming no build is running.`)
    }
    throw error
  }
  let stagingDirectory: string | undefined
  try {
    for (const definition of GOAL_BOOK_PUBLICATION_REGISTRY) {
      verifyGoalBookSourceAtlasInputs(goalBookPublicationPaths(definition, outputDirectory), REPOSITORY_ROOT, options.prerequisiteReductionContext)
    }
    const environmentDigest = await renderEnvironmentDigest(executablePath)
    const rendererCodeDigests = await goalBookRendererCodeDigests()
    const previousCache = await readGoalBookBuildCache(outputDirectory)
    const nextCache: GoalBookBuildCache = { schemaVersion: 1, books: {} }
    const index: GoalBookPublicationIndex = { schemaVersion: 1, books: [] }
    stagingDirectory = await mkdtemp(join(dirname(outputDirectory), '.goal-book-build-'))
    let rendered = 0
    for (const definition of GOAL_BOOK_PUBLICATION_REGISTRY) {
      const paths = goalBookPublicationPaths(definition, stagingDirectory)
      // Each edition has its own loader, original-source supplement and renderer (goalBookEditions).
      const model = await loadGoalBookPublicationModel(definition, paths.configPath, options.prerequisiteReductionContext)
      const modelBytes = serialize(model)
      const originalSources = goalBookPublicationOriginalSources(model, REPOSITORY_ROOT, paths.configPath)
      parseGoalBookOriginalSources(originalSources, model)
      const sourceBytes = serializeGoalBookOriginalSources(originalSources)
      if (Buffer.byteLength(sourceBytes) > MAX_GOAL_BOOK_ORIGINAL_SOURCES_BYTES) {
        throw new Error(`Original-source index exceeds its size budget: ${definition.bookId}`)
      }
      const inputDigest = hashGoalBookBuildBytes(serialize({
        environmentDigest,
        rendererCode: rendererCodeDigests[definition.edition] ?? missingRendererCode(definition.edition),
        model: hashGoalBookBuildBytes(modelBytes),
        originalSources: hashGoalBookBuildBytes(sourceBytes),
      }))
      const filenames = goalBookBuildArtifactNames(definition)
      const cached = !options.force && await goalBookBuildCacheMatches(
        previousCache.books[definition.bookId], inputDigest, outputDirectory, filenames,
      )
      if (cached) {
        for (const filename of filenames) {
          await copyFile(join(outputDirectory, filename), join(stagingDirectory, filename))
        }
        console.log(`Goal book reused after input/output hash checks: ${definition.bookId}`)
      } else {
        console.log(`Building goal book: ${definition.bookId}; ${model.pages.length} goal pages`)
        await writeFile(paths.modelPath, modelBytes, 'utf8')
        await writeFile(paths.originalSourcesPath, sourceBytes, 'utf8')
        const manifest = await renderGoalBookPublicationPdf(model, paths.pdfPath, {
          feedbackBaseUrl: FEEDBACK_BASE_URL,
          repositoryRoot: REPOSITORY_ROOT,
          publicRoot: DEFAULT_PUBLIC_ROOT,
          printDerivativeProfile: 'bounded-atlas',
          chromiumExecutablePath: executablePath,
        })
        await writeGoalBookRenderManifest(manifest, paths.renderManifestPath)
        // An unchanged book keeps its released bytes: only the generation time would differ.
        if (await carryForwardReleasedGoalBookPdf(goalBookPublicationPaths(definition, outputDirectory), paths)) {
          console.log(`Goal-book PDF carried forward with its released bytes: ${definition.bookId}`)
        }
        rendered += 1
      }
      const outputs: Record<string, string> = {}
      for (const filename of filenames) outputs[filename] = await hashGoalBookBuildFile(join(stagingDirectory, filename))
      nextCache.books[definition.bookId] = { inputDigest, outputs }
      index.books.push(await publicationIndexEntry(definition, model, stagingDirectory))
    }
    const indexBytes = serialize(index)
    parseGoalBookPublicationIndex(indexBytes)
    await writeFile(join(stagingDirectory, 'index.json'), indexBytes, 'utf8')
    await writeFile(join(stagingDirectory, GOAL_BOOK_BUILD_CACHE_FILE), serialize(nextCache), 'utf8')
    for (const definition of GOAL_BOOK_PUBLICATION_REGISTRY) {
      await verifyPublishedGoalBook(goalBookPublicationPaths(definition, stagingDirectory), options.prerequisiteReductionContext,
        { chromiumExecutablePath: executablePath })
      console.log(`Goal-book publication verified: ${definition.bookId}`)
    }
    // No book becomes visible until the complete registry passes the original strict gate.
    await promoteGoalBookBuildDirectory(stagingDirectory, outputDirectory, publicationFilenames())
    stagingDirectory = undefined
    console.log(`Goal-book publication ready: ${GOAL_BOOK_PUBLICATION_REGISTRY.length} books; ${rendered} rendered; ${outputDirectory}`)
    return { outputDirectory, rendered, reused: GOAL_BOOK_PUBLICATION_REGISTRY.length - rendered }
  } finally {
    if (stagingDirectory) await rm(stagingDirectory, { recursive: true, force: true })
    await rmdir(lockPath)
  }
}

const main = async () => {
  const options: GoalBookPublicationsBuildOptions = {}
  const args = process.argv.slice(2)
  for (let index = 0; index < args.length; index += 1) {
    const flag = args[index]
    if (flag === '--help' || flag === '-h') {
      console.log('Usage: tsx scripts/buildGoalBookPublications.ts [--force] [--output-dir <directory>] [--chromium-executable-path <file>]')
      return
    }
    if (flag === '--force') { options.force = true; continue }
    if (!['--output-dir', '--chromium-executable-path'].includes(flag)) throw new Error(`Unknown goal-book build argument: ${flag}`)
    const value = args[++index]
    if (!value || value.startsWith('--')) throw new Error(`Missing value for ${flag}`)
    if (flag === '--output-dir') options.outputDirectory = resolve(value)
    else options.chromiumExecutablePath = resolve(value)
  }
  options.prerequisiteReductionContext = await loadVerifiedPrerequisiteReductionContext()
  await buildGoalBookPublications(options)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  })
}
