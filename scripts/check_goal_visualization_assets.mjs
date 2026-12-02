import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { normalizeGoalVisualizationSubject } from './goal_visualization_scope.mjs'
import { getReviewedGoalVisualizationEditionSha256, isDatedGoalVisualizationUrl } from './reviewed_goal_visualization_edition.mjs'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
// The test points the check at a small fixture repository; CI and run_ci.sh use the real one.
const repoRoot = path.resolve(process.env.GOAL_VISUALIZATION_CHECK_ROOT || path.join(scriptDir, '..'))
const canonicalDir = path.join(
  repoRoot,
  'curricula/DE/Gymnasium/canonical',
)
const runtimeRoots = [
  'app/public/assets/goal-visualizations',
  'backend/src/main/resources/static/assets/goal-visualizations',
]
const canonicalRoot = 'curricula/DE/Gymnasium/visualizations'
// A course outside the Gymnasium catalogs keeps its images beside its own data, under
// <course>/static/assets/goal-visualizations/, as scripts/deploy_goal_visualizations.ts finds them.
const courseAssetSuffix = path.join('static', 'assets', 'goal-visualizations')
const skippedCourseDirectories = new Set(['Gymnasium', 'quality', 'input', 'visualizations', 'provenance', 'node_modules'])
const allowedExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg'])
// Existing SVG reference/source files are not all goal-primary assets. Keep
// the historical orphan scan scoped to raster assets; linked SVGs are checked
// above for exact paths, identical copies and standalone content.
const orphanScanExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp'])
const historicalAssetManifest = JSON.parse(fs.readFileSync(path.join(
  repoRoot,
  'scripts/config/historical-goal-visualization-assets.json',
), 'utf8'))

function repoRelative(filePath) {
  return path.relative(repoRoot, filePath).split(path.sep).join('/')
}

function fail(message) {
  failures.push(message)
}

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex')
}

function safeStandaloneSvg(filePath) {
  const source = fs.readFileSync(filePath, 'utf8')
  if (!/^\s*(?:<\?xml[^>]*>\s*)?<svg\b[^>]*\bxmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/iu.test(source)) {
    return false
  }
  return !/(?:<!DOCTYPE|<!ENTITY|<\s*(?:script|foreignObject|iframe|object|embed|image|use|a)\b|\bon[a-z]+\s*=|\b(?:href|xlink:href)\s*=|@import|url\(\s*["']?(?!#))/iu.test(source)
}

function imageFilesBelow(rootPath) {
  if (!fs.existsSync(rootPath)) return []
  const files = []
  const pending = [rootPath]
  while (pending.length > 0) {
    const current = pending.pop()
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const entryPath = path.join(current, entry.name)
      if (entry.isDirectory()) {
        pending.push(entryPath)
      } else if (entry.isFile() && orphanScanExtensions.has(path.extname(entry.name).toLowerCase())) {
        files.push(entryPath)
      }
    }
  }
  return files.sort()
}

function findCourseVisualizationDirectories(directory, depth = 0) {
  if (depth > 8 || !fs.existsSync(directory)) return []
  const found = []
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isDirectory() || skippedCourseDirectories.has(entry.name)) continue
    const fullPath = path.join(directory, entry.name)
    if (fullPath.endsWith(courseAssetSuffix)) found.push(fullPath)
    else found.push(...findCourseVisualizationDirectories(fullPath, depth + 1))
  }
  return found.sort()
}

function resolveWithinRoot(rootPath, relativePath) {
  const absoluteRoot = path.resolve(rootPath)
  const resolved = path.resolve(absoluteRoot, relativePath)
  if (resolved !== absoluteRoot && !resolved.startsWith(`${absoluteRoot}${path.sep}`)) {
    return null
  }
  return resolved
}

function realPathIsWithinRoot(rootPath, targetPath) {
  const realRoot = fs.realpathSync(rootPath)
  const realTarget = fs.realpathSync(targetPath)
  return realTarget === realRoot || realTarget.startsWith(`${realRoot}${path.sep}`)
}

/**
 * The English edition of a goal image (`urlEn`): its own review status, a path beside the main
 * file and the same copies with equal bytes as the main file. Readers show it only with that
 * status; its approval is bound to its own bytes, never to the main file's.
 */
function checkEnglishEdition(link, prefix, owner, sourceRoot, sourceLabel, mainAssetRelativePath, expectedFileName) {
  if (link.urlEn === undefined && link.reviewStatusEn === undefined) return
  if (typeof link.urlEn !== 'string' || !link.urlEn.startsWith('/assets/goal-visualizations/')) {
    fail(`${prefix}: urlEn must start with /assets/goal-visualizations/.`)
    return
  }
  if (typeof link.reviewStatusEn !== 'string' || link.reviewStatusEn.trim() === '') {
    fail(`${prefix}: an English image (urlEn) needs its own reviewStatusEn.`)
  }
  if (link.urlEn === link.url) fail(`${prefix}: urlEn must name a file of its own, not the main url.`)
  const extension = path.extname(link.urlEn).toLowerCase()
  if (!allowedExtensions.has(extension)) fail(`${prefix}: unsupported English image extension ${extension}.`)
  const assetRelativePath = link.urlEn.replace('/assets/goal-visualizations/', '')
  if (assetRelativePath.split('/').some((segment) => segment === '' || segment === '.' || segment === '..' || segment.includes('\\'))) {
    fail(`${prefix}: urlEn has an invalid path segment.`)
    return
  }
  if (expectedFileName) {
    const englishFileName = expectedFileName.replace(/(\.[a-z]+)$/u, '.en$1')
    if (path.posix.dirname(assetRelativePath) !== path.posix.dirname(mainAssetRelativePath)
      || path.posix.basename(assetRelativePath) !== englishFileName.replace(/\.[a-z]+$/u, extension)) {
      fail(`${prefix}: urlEn must be ${path.posix.dirname(mainAssetRelativePath)}/${link.skillpilotId}.en<extension>.`)
      return
    }
  }
  const previousOwner = assetOwners.get(assetRelativePath)
  if (previousOwner && previousOwner !== owner) {
    fail(`${prefix}: asset ${assetRelativePath} is already owned by ${previousOwner}.`)
  } else {
    assetOwners.set(assetRelativePath, owner)
  }
  expectedAssetRelativePaths.add(assetRelativePath)
  const assetCopies = []
  const sourcePath = resolveWithinRoot(sourceRoot, assetRelativePath)
  if (!sourcePath || !fs.existsSync(sourcePath)) {
    fail(`${prefix}: missing English ${sourceLabel} asset ${assetRelativePath}.`)
  } else if (!realPathIsWithinRoot(sourceRoot, sourcePath)) {
    fail(`${prefix}: English ${sourceLabel} asset escapes its root through a symlink.`)
  } else {
    assetCopies.push(sourcePath)
    if (extension === '.svg' && !safeStandaloneSvg(sourcePath)) {
      fail(`${prefix}: SVG must be standalone and contain no active or external content.`)
    }
  }
  for (const runtimeRoot of runtimeRoots) {
    const runtimePath = resolveWithinRoot(path.join(repoRoot, runtimeRoot), assetRelativePath)
    if (!runtimePath || !fs.existsSync(runtimePath)) {
      fail(`${prefix}: missing English runtime asset ${runtimeRoot}/${assetRelativePath}.`)
    } else if (!realPathIsWithinRoot(path.join(repoRoot, runtimeRoot), runtimePath)) {
      fail(`${prefix}: English runtime asset escapes ${runtimeRoot} through a symlink.`)
    } else {
      assetCopies.push(runtimePath)
    }
  }
  if (assetCopies.length === runtimeRoots.length + 1 && new Set(assetCopies.map(sha256)).size !== 1) {
    fail(`${prefix}: ${sourceLabel}/public/backend asset hashes differ for ${assetRelativePath}.`)
  }
}

// A retired dated edition no longer appears in current QA. Only an exact,
// archived positive review of that former primary may establish its historical
// identity; current approval continues to come exclusively from the active QA.
function retiredDatedEditionWitness(entry, subject, goalId) {
  const reviewRoot = path.join(repoRoot, 'curricula/DE/Gymnasium/quality/goal-visualization-review')
  if (typeof entry.reviewEvidencePath !== 'string'
    || !entry.reviewEvidencePath.startsWith('curricula/DE/Gymnasium/quality/goal-visualization-review/')
    || !/^[a-zA-Z0-9_./-]+\.json$/u.test(entry.reviewEvidencePath)
    || entry.reviewEvidencePath.split('/').some(segment => segment === '.' || segment === '..' || segment === '')
    || !/^sha256:[0-9a-f]{64}$/u.test(entry.reviewEvidenceSha256 ?? '')) return false
  const filename = path.resolve(repoRoot, entry.reviewEvidencePath)
  if (!fs.existsSync(filename) || !realPathIsWithinRoot(repoRoot, filename) || !realPathIsWithinRoot(reviewRoot, filename)
    || !fs.statSync(filename).isFile() || `sha256:${sha256(filename)}` !== entry.reviewEvidenceSha256) return false
  let review
  try { review = JSON.parse(fs.readFileSync(filename, 'utf8')) }
  catch (error) { if (error instanceof SyntaxError) return false; throw error }
  if (review?.schemaVersion !== 1 || !Array.isArray(review.rows)) return false
  const rows = review.rows.filter(row => row?.goalId === goalId)
  if (rows.length !== 1) return false
  const [row] = rows
  // This witness format is the existing reviewed edition batch (e.g. Newton I),
  // not a free-form justification in the historical manifest.
  return row.newCanonical === `${canonicalRoot}/${entry.path}`
    && row.newPublic === `app/public/assets/goal-visualizations/${entry.path}`
    && row.newSha256 === `sha256:${entry.sha256}`
    && row.reviewAgainstCurrentWording?.decision === 'keep'
}

const failures = []
let checkedLinks = 0
let checkedLandscapes = 0
const expectedAssetRelativePaths = new Set()
const assetOwners = new Map()
const historicalAssets = new Map()
const retiredDatedSuccessors = new Map()
const gymnasiumPrimaryAssets = new Map()

if (historicalAssetManifest.schemaVersion !== 1 || !Array.isArray(historicalAssetManifest.assets)) {
  fail('Historical visualization asset manifest has an unsupported format.')
} else {
  for (const entry of historicalAssetManifest.assets) {
    const relativePath = entry?.path
    const legacy = typeof relativePath === 'string'
      && /^([a-z0-9-]+)\/([0-9a-f-]{36})\/\2(?:-[a-z0-9]+)*\.(png|jpe?g|webp|svg)$/u.test(relativePath)
    const [subject, goalId] = typeof relativePath === 'string' ? relativePath.split('/') : []
    const dated = typeof relativePath === 'string'
      && isDatedGoalVisualizationUrl(subject, goalId, `/assets/goal-visualizations/${relativePath}`)
    if ((!legacy && !dated)
      || !/^[0-9a-f]{64}$/u.test(entry?.sha256 ?? '')
      || historicalAssets.has(relativePath)) {
      fail(`Invalid or duplicate historical visualization asset: ${String(relativePath)}.`)
      continue
    }
    if (dated) {
      if (!retiredDatedEditionWitness(entry, subject, goalId)) {
        fail(`${relativePath}: retired dated PNG lacks an exact archived positive review.`)
        continue
      }
      const successor = entry.supersededBy
      const sameGoal = typeof successor === 'string' && successor !== relativePath
        && path.posix.dirname(successor) === `${subject}/${goalId}`
        && (isDatedGoalVisualizationUrl(subject, goalId, `/assets/goal-visualizations/${successor}`)
          || [...allowedExtensions].some(extension => path.posix.basename(successor) === `${goalId}${extension}`))
      if (!sameGoal) {
        fail(`${relativePath}: retired dated PNG successor must belong to the same goal.`)
        continue
      }
      retiredDatedSuccessors.set(relativePath, { successor, subject, goalId })
    }
    historicalAssets.set(relativePath, entry.sha256)
  }
}

const landscapePaths = fs.readdirSync(canonicalDir)
  .filter((name) => name.endsWith('.json'))
  .sort()
  .map((name) => path.join(canonicalDir, name))

for (const landscapePath of landscapePaths) {
  checkedLandscapes += 1
  const landscape = JSON.parse(fs.readFileSync(landscapePath, 'utf8'))
  const landscapeLabel = repoRelative(landscapePath)
  const landscapeSubject = normalizeGoalVisualizationSubject(landscape.subject)

  for (const goal of landscape.goals ?? []) {
    const visualizationLinks = (goal.resourceLinks ?? []).filter((link) => (
      link?.type === 'goal-visualization' || link?.resourceType === 'goal-visualization'
    ))
    if (visualizationLinks.length > 1) {
      fail(`${landscapeLabel}:${goal.id}: expected at most one primary goal-visualization link, found ${visualizationLinks.length}.`)
    }

    for (const link of visualizationLinks) {
      checkedLinks += 1

      const prefix = `${landscapeLabel}:${goal.id}`
      if (link.resourceType !== 'image') {
        fail(`${prefix}: goal-visualization link must use resourceType=image.`)
      }
      if (link.role !== 'primary') {
        fail(`${prefix}: goal-visualization link must use role=primary.`)
      }
      if (link.skillpilotId !== goal.id) {
        fail(`${prefix}: skillpilotId must equal the containing goal id.`)
      }
      if (!link.altText || typeof link.altText !== 'string' || link.altText.trim() === '') {
        fail(`${prefix}: goal-visualization link is missing altText.`)
      }
      if (!link.reviewStatus || typeof link.reviewStatus !== 'string' || link.reviewStatus.trim() === '') {
        fail(`${prefix}: goal-visualization link is missing reviewStatus.`)
      }
      if (!link.url || typeof link.url !== 'string') {
        fail(`${prefix}: goal-visualization link is missing url.`)
        continue
      }
      if (!link.url.startsWith('/assets/goal-visualizations/')) {
        fail(`${prefix}: url must start with /assets/goal-visualizations/.`)
        continue
      }

      const extension = path.extname(link.url).toLowerCase()
      if (!allowedExtensions.has(extension)) {
        fail(`${prefix}: unsupported image extension ${extension}.`)
      }
      const expectedFileName = `${goal.id}${extension}`
      const matchesDefaultFileName = path.basename(link.url) === expectedFileName
      const editionSha256 = matchesDefaultFileName ? undefined
        : getReviewedGoalVisualizationEditionSha256(repoRoot, landscapeSubject, goal.id, link.url)
      if (!editionSha256 && !matchesDefaultFileName) {
        fail(`${prefix}: image filename must be ${expectedFileName} or a QA-bound dated PNG edition.`)
      }

      const assetRelativePath = link.url.replace('/assets/goal-visualizations/', '')
      const assetSegments = assetRelativePath.split('/')
      const subjectSegment = assetSegments[0] ?? ''
      if (
        assetSegments.length !== 3
        || !/^[a-z0-9][a-z0-9-]*$/u.test(subjectSegment)
        || assetSegments[1] !== goal.id
        || (!editionSha256 && assetSegments[2] !== expectedFileName)
        || assetSegments.some((segment) => segment === '.' || segment === '..' || segment.includes('\\'))
      ) {
        fail(`${prefix}: url must use the exact path schema <subject>/${goal.id}/${expectedFileName}.`)
        continue
      }
      const previousOwner = assetOwners.get(assetRelativePath)
      if (previousOwner && previousOwner !== prefix) {
        fail(`${prefix}: asset ${assetRelativePath} is already owned by ${previousOwner}.`)
      } else {
        assetOwners.set(assetRelativePath, prefix)
      }
      expectedAssetRelativePaths.add(assetRelativePath)
      gymnasiumPrimaryAssets.set(assetRelativePath, { subject: landscapeSubject, goalId: goal.id })

      const canonicalPath = resolveWithinRoot(path.join(repoRoot, canonicalRoot), assetRelativePath)
      if (!canonicalPath) {
        fail(`${prefix}: canonical asset path escapes the visualization root.`)
        continue
      }
      const assetCopies = []
      if (!fs.existsSync(canonicalPath)) {
        fail(`${prefix}: missing canonical asset ${repoRelative(canonicalPath)}.`)
      } else if (!realPathIsWithinRoot(path.join(repoRoot, canonicalRoot), canonicalPath)) {
        fail(`${prefix}: canonical asset escapes the visualization root through a symlink.`)
      } else {
        assetCopies.push(canonicalPath)
        if (extension === '.svg' && !safeStandaloneSvg(canonicalPath)) {
          fail(`${prefix}: SVG must be standalone and contain no active or external content.`)
        }
      }

      const promptPath = path.join(path.dirname(canonicalPath), 'prompt.de.md')
      if (!fs.existsSync(promptPath)) {
        fail(`${prefix}: missing canonical provider prompt ${repoRelative(promptPath)}.`)
      } else if (!realPathIsWithinRoot(path.join(repoRoot, canonicalRoot), promptPath)) {
        fail(`${prefix}: canonical provider prompt escapes the visualization root through a symlink.`)
      }

      for (const runtimeRoot of runtimeRoots) {
        const runtimePath = resolveWithinRoot(path.join(repoRoot, runtimeRoot), assetRelativePath)
        if (!runtimePath) {
          fail(`${prefix}: runtime asset path escapes ${runtimeRoot}.`)
          continue
        }
        if (!fs.existsSync(runtimePath)) {
          fail(`${prefix}: missing runtime asset ${repoRelative(runtimePath)}.`)
        } else if (!realPathIsWithinRoot(path.join(repoRoot, runtimeRoot), runtimePath)) {
          fail(`${prefix}: runtime asset escapes ${runtimeRoot} through a symlink.`)
        } else {
          assetCopies.push(runtimePath)
        }
      }

      if (assetCopies.length === runtimeRoots.length + 1) {
        const hashes = assetCopies.map(sha256)
        if (new Set(hashes).size !== 1) {
          fail(`${prefix}: canonical/public/backend asset hashes differ for ${assetRelativePath}.`)
        }
        if (editionSha256 && hashes.some((hash) => hash !== editionSha256)) {
          fail(`${prefix}: dated PNG edition hash differs from QA for ${assetRelativePath}.`)
        }
      }
      checkEnglishEdition(link, prefix, prefix, path.join(repoRoot, canonicalRoot), 'canonical',
        assetRelativePath, expectedFileName)
    }
  }
}

// Courses: the same link rules, with the asset in the course's own folder and its two
// runtime copies. A course may show one figure for several of its goals.
const courseVisualizationDirectories = findCourseVisualizationDirectories(path.join(repoRoot, 'curricula'))
for (const courseAssetRoot of courseVisualizationDirectories) {
  const courseRoot = path.resolve(courseAssetRoot, '..', '..', '..')
  const jsonDir = path.join(courseRoot, 'json')
  const coursePaths = fs.existsSync(jsonDir)
    ? fs.readdirSync(jsonDir).filter((name) => name.endsWith('.json')).sort().map((name) => path.join(jsonDir, name))
    : []
  for (const coursePath of coursePaths) {
    const course = JSON.parse(fs.readFileSync(coursePath, 'utf8'))
    if (!Array.isArray(course.goals)) continue
    checkedLandscapes += 1
    const courseLabel = repoRelative(coursePath)
    for (const goal of course.goals) {
      const visualizationLinks = (goal.resourceLinks ?? []).filter((link) => (
        link?.type === 'goal-visualization' || link?.resourceType === 'goal-visualization'
      ))
      if (visualizationLinks.length > 1) {
        fail(`${courseLabel}:${goal.id}: expected at most one primary goal-visualization link, found ${visualizationLinks.length}.`)
      }
      for (const link of visualizationLinks) {
        checkedLinks += 1
        const prefix = `${courseLabel}:${goal.id}`
        if (link.resourceType !== 'image') fail(`${prefix}: goal-visualization link must use resourceType=image.`)
        if (link.role !== 'primary') fail(`${prefix}: goal-visualization link must use role=primary.`)
        if (link.skillpilotId !== goal.id) fail(`${prefix}: skillpilotId must equal the containing goal id.`)
        if (typeof link.altText !== 'string' || link.altText.trim() === '') fail(`${prefix}: goal-visualization link is missing altText.`)
        if (typeof link.reviewStatus !== 'string' || link.reviewStatus.trim() === '') fail(`${prefix}: goal-visualization link is missing reviewStatus.`)
        if (typeof link.url !== 'string' || !link.url.startsWith('/assets/goal-visualizations/')) {
          fail(`${prefix}: url must start with /assets/goal-visualizations/.`)
          continue
        }
        const extension = path.extname(link.url).toLowerCase()
        if (!allowedExtensions.has(extension)) fail(`${prefix}: unsupported image extension ${extension}.`)
        const assetRelativePath = link.url.replace('/assets/goal-visualizations/', '')
        if (assetRelativePath.split('/').some((segment) => segment === '' || segment === '.' || segment === '..' || segment.includes('\\'))) {
          fail(`${prefix}: url has an invalid path segment.`)
          continue
        }
        const owner = `course ${repoRelative(courseRoot)}`
        const previousOwner = assetOwners.get(assetRelativePath)
        if (previousOwner && previousOwner !== owner) {
          fail(`${prefix}: asset ${assetRelativePath} is already owned by ${previousOwner}.`)
        } else {
          assetOwners.set(assetRelativePath, owner)
        }
        expectedAssetRelativePaths.add(assetRelativePath)

        const assetCopies = []
        const coursePathOfAsset = resolveWithinRoot(courseAssetRoot, assetRelativePath)
        if (!coursePathOfAsset || !fs.existsSync(coursePathOfAsset)) {
          fail(`${prefix}: missing course asset ${repoRelative(path.join(courseAssetRoot, assetRelativePath))}.`)
        } else if (!realPathIsWithinRoot(courseAssetRoot, coursePathOfAsset)) {
          fail(`${prefix}: course asset escapes ${repoRelative(courseAssetRoot)} through a symlink.`)
        } else {
          assetCopies.push(coursePathOfAsset)
          if (extension === '.svg' && !safeStandaloneSvg(coursePathOfAsset)) {
            fail(`${prefix}: SVG must be standalone and contain no active or external content.`)
          }
        }
        for (const runtimeRoot of runtimeRoots) {
          const runtimePath = resolveWithinRoot(path.join(repoRoot, runtimeRoot), assetRelativePath)
          if (!runtimePath || !fs.existsSync(runtimePath)) {
            fail(`${prefix}: missing runtime asset ${runtimeRoot}/${assetRelativePath}.`)
          } else if (!realPathIsWithinRoot(path.join(repoRoot, runtimeRoot), runtimePath)) {
            fail(`${prefix}: runtime asset escapes ${runtimeRoot} through a symlink.`)
          } else {
            assetCopies.push(runtimePath)
          }
        }
        if (assetCopies.length === runtimeRoots.length + 1 && new Set(assetCopies.map(sha256)).size !== 1) {
          fail(`${prefix}: course/public/backend asset hashes differ for ${assetRelativePath}.`)
        }
        checkEnglishEdition(link, prefix, owner, courseAssetRoot, 'course', assetRelativePath, null)
      }
    }
  }
}

// Exact, hash-bound exceptions retain old published or review-bound URLs after
// a primary replacement or assessment-material relocation. They are not evidence
// for current image QA. The active primary is checked independently above.
for (const [relativePath, { successor, subject, goalId }] of retiredDatedSuccessors) {
  // A later retirement must not rewrite the former edition's original review
  // or successor pointer. Walk only fully witnessed dated entries until the
  // same goal's primary is reached; never accept a cycle or a dangling link.
  const visited = new Set([relativePath])
  let next = successor
  while (true) {
    if (visited.has(next)) {
      fail(`${relativePath}: retired dated PNG successor chain has a cycle.`)
      break
    }
    visited.add(next)
    const primary = gymnasiumPrimaryAssets.get(next)
    if (primary?.subject === subject && primary?.goalId === goalId) break
    const retired = retiredDatedSuccessors.get(next)
    if (retired?.subject !== subject || retired?.goalId !== goalId) {
      fail(`${relativePath}: retired dated PNG successor chain does not reach the current primary of its goal.`)
      break
    }
    next = retired.successor
  }
}
for (const [relativePath, expectedHash] of historicalAssets) {
  if (expectedAssetRelativePaths.has(relativePath)) {
    fail(`${relativePath}: historical asset is still a current primary link.`)
  }
  for (const root of [canonicalRoot, ...runtimeRoots]) {
    const absoluteRoot = path.join(repoRoot, root)
    const assetPath = resolveWithinRoot(absoluteRoot, relativePath)
    if (!assetPath || !fs.existsSync(assetPath) || !realPathIsWithinRoot(absoluteRoot, assetPath)) {
      fail(`${root}/${relativePath}: pinned historical asset is missing or escapes its root.`)
    } else if (sha256(assetPath) !== expectedHash) {
      fail(`${root}/${relativePath}: pinned historical asset hash changed.`)
    }
  }
}

for (const root of [canonicalRoot, ...runtimeRoots, ...courseVisualizationDirectories.map(repoRelative)]) {
  const absoluteRoot = path.join(repoRoot, root)
  for (const imagePath of imageFilesBelow(absoluteRoot)) {
    const relativeAssetPath = path.relative(absoluteRoot, imagePath).split(path.sep).join('/')
    if (!expectedAssetRelativePaths.has(relativeAssetPath) && !historicalAssets.has(relativeAssetPath)) {
      fail(`${repoRelative(imagePath)}: orphan image has no canonical primary goal-visualization link.`)
    }
  }
}

if (failures.length > 0) {
  console.error(`Goal visualization asset check failed with ${failures.length} issue(s):`)
  failures.slice(0, 50).forEach((failure) => console.error(`- ${failure}`))
  if (failures.length > 50) {
    console.error(`... ${failures.length - 50} more issue(s) omitted.`)
  }
  process.exit(1)
}

console.log(`Goal visualization asset check passed for ${checkedLinks} link(s) in ${checkedLandscapes} landscape(s).`)
