import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(scriptDir, '../..')
const docsRoot = resolve(repoRoot, 'docs')
const repoAbsolutePrefixes = [
  `${repoRoot}${sep}`,
  '/home/enpasos/projects/skillpilot/',
]

// Docs are published as a MkDocs site whose root is `docs/`. A relative link
// that escapes that tree resolves on GitHub but 404s on the published site, so
// links to repository files outside `docs/` must use these prefixes instead.
const repoBlobPrefix = 'https://github.com/enpasos/skillpilot/blob/main/'
const repoTreePrefix = 'https://github.com/enpasos/skillpilot/tree/main/'

// Published pages are read elsewhere, where a link to this computer is dead.
// The one exception is a guide whose links need the preview it starts locally.
const localLinkPattern = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?=[:/?#]|$)/iu
const localLinkPages = new Set(['docs/dev/hessen-physik-e1-vorschau.md'])

function repoUrlFor(absolutePath: string): string {
  const prefix = statSync(absolutePath).isDirectory() ? repoTreePrefix : repoBlobPrefix
  return `${prefix}${encodeURI(repoRelative(absolutePath))}`
}

function toPosixPath(path: string): string {
  return path.split(sep).join('/')
}

function repoRelative(path: string): string {
  return toPosixPath(relative(repoRoot, path))
}

function isExternalLink(target: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/i.test(target)
}

function stripMarkdownLinkTarget(target: string): string {
  const trimmed = target.trim()
  // Markdown permits an optional quoted title after the destination, for
  // example an image's "width=360" title used by the WebGUI and PDF renderer.
  const destination = trimmed.match(/^(<[^>]+>|\S+)(?:\s+(?:"[^"]*"|'[^']*'))?$/)?.[1] ?? trimmed
  if (destination.startsWith('<') && destination.endsWith('>')) {
    return destination.slice(1, -1)
  }
  return destination
}

function stripFragmentAndQuery(target: string): string {
  const withoutFragment = target.split('#')[0]
  return withoutFragment.split('?')[0]
}

function isInsideDocs(absolutePath: string): boolean {
  const relativePath = relative(docsRoot, absolutePath)
  return relativePath.length > 0 && !relativePath.startsWith('..') && !isAbsolute(relativePath)
}

function resolveTarget(linkSource: string, target: string): string | null {
  const cleaned = stripFragmentAndQuery(stripMarkdownLinkTarget(target))
  if (cleaned.length === 0) return null

  const repoUrlPrefix = [repoBlobPrefix, repoTreePrefix].find((prefix) => cleaned.startsWith(prefix))
  if (repoUrlPrefix) {
    return resolve(repoRoot, decodeURI(cleaned.slice(repoUrlPrefix.length)))
  }

  if (isExternalLink(cleaned)) return null

  if (cleaned.startsWith('/')) {
    const repoAbsolutePrefix = repoAbsolutePrefixes.find((prefix) => cleaned.startsWith(prefix))
    if (repoAbsolutePrefix) {
      return resolve(repoRoot, cleaned.slice(repoAbsolutePrefix.length))
    }
    return null
  }

  return resolve(dirname(linkSource), cleaned)
}

function discoverMarkdownFiles(args: string[]): string[] {
  const inputs = args.length > 0 ? args : ['docs']
  const files = new Set<string>()

  inputs.forEach((input) => {
    const absolute = resolve(repoRoot, input)
    if (!existsSync(absolute)) {
      throw new Error(`Markdown link check input does not exist: ${input}`)
    }

    const stats = statSync(absolute)
    if (stats.isDirectory()) {
      collectMarkdownFiles(absolute).forEach((file) => files.add(file))
      return
    }

    if (stats.isFile() && extname(absolute).toLowerCase() === '.md') {
      files.add(absolute)
      return
    }

    throw new Error(`Markdown link check input is not a Markdown file or directory: ${input}`)
  })

  return Array.from(files).sort((left, right) => repoRelative(left).localeCompare(repoRelative(right), 'en'))
}

function loadCompendiaSourceDirs(): Set<string> {
  const regPath = resolve(repoRoot, 'docs/compendia.json')
  if (!existsSync(regPath)) return new Set(['docs/concept/skill-graph/source'])
  const parsed = JSON.parse(readFileSync(regPath, 'utf8')) as {
    compendia?: Array<{ sourceDir?: unknown }>
  }
  return new Set(
    (parsed.compendia ?? [])
      .map((entry) => entry.sourceDir)
      .filter((dir): dir is string => typeof dir === 'string' && dir.length > 0),
  )
}

const excludedSourceDirs = loadCompendiaSourceDirs()

function loadDeclaredBinaryTargets(): Set<string> {
  if (process.env.SKILLPILOT_REQUIRE_DOC_BINARIES === '1') return new Set()
  const manifestCandidates = [
    resolve(repoRoot, 'tmp/compendia/declared-binaries.json'),
    resolve(repoRoot, 'tmp/skill-graph-document/declared-binaries.json'),
  ]
  const binaries = new Set<string>()
  for (const manifestPath of manifestCandidates) {
    if (!existsSync(manifestPath)) continue
    const parsed = JSON.parse(readFileSync(manifestPath, 'utf8')) as { binaries?: unknown }
    if (!Array.isArray(parsed.binaries)) continue
    for (const entry of parsed.binaries) {
      if (typeof entry === 'string') binaries.add(entry)
    }
  }
  return binaries
}

function collectMarkdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const absolute = resolve(dir, entry.name)
      if (entry.isDirectory()) {
        if (excludedSourceDirs.has(repoRelative(absolute))) return []
        return collectMarkdownFiles(absolute)
      }
      if (entry.isFile() && extname(absolute).toLowerCase() === '.md') return [absolute]
      return []
    })
}

function extractMarkdownLinkTargets(markdown: string): string[] {
  const targets: string[] = []
  const linkPattern = /!?\[[^\]]*]\(([^)\n]+)\)/g
  let match: RegExpExecArray | null
  while ((match = linkPattern.exec(markdown)) !== null) {
    targets.push(match[1])
  }
  return targets
}

const declaredBinaryTargets = loadDeclaredBinaryTargets()
const markdownFiles = discoverMarkdownFiles(process.argv.slice(2))
const failures: string[] = []

markdownFiles.forEach((file) => {
  const text = readFileSync(file, 'utf8')
  const sourceIsPublished = isInsideDocs(file)
  extractMarkdownLinkTargets(text).forEach((target) => {
    if (
      sourceIsPublished
      && localLinkPattern.test(stripMarkdownLinkTarget(target))
      && !localLinkPages.has(repoRelative(file))
    ) {
      failures.push(`${repoRelative(file)}: ${target} is a link to this computer; write the address as code instead`)
      return
    }
    const resolved = resolveTarget(file, target)
    if (resolved === null) return
    const resolvedRel = repoRelative(resolved)
    if (!existsSync(resolved) && !declaredBinaryTargets.has(resolvedRel)) {
      failures.push(`${repoRelative(file)}: missing ${target}`)
      return
    }

    const cleaned = stripFragmentAndQuery(stripMarkdownLinkTarget(target))
    if (repoAbsolutePrefixes.some((prefix) => cleaned.startsWith(prefix))) {
      failures.push(
        `${repoRelative(file)}: ${target} uses an absolute local filesystem path; use a relative docs link or ${repoUrlFor(resolved)}`,
      )
      return
    }
    const escapesDocsTree = sourceIsPublished && !isExternalLink(cleaned) && !isInsideDocs(resolved)
    if (escapesDocsTree) {
      failures.push(
        `${repoRelative(file)}: ${target} leaves the docs/ tree and would 404 on the published site; ` +
          `link it as ${repoUrlFor(resolved)}`,
      )
      return
    }
    const hitsExcludedSource =
      sourceIsPublished &&
      !isExternalLink(cleaned) &&
      Array.from(excludedSourceDirs).some((dir) => resolvedRel === dir || resolvedRel.startsWith(`${dir}/`))
    if (hitsExcludedSource) {
      failures.push(
        `${repoRelative(file)}: ${target} targets an excluded compendium source directory and would 404 on the published site; ` +
          `link it as ${repoUrlFor(resolved)}`,
      )
      return
    }
    if (
      sourceIsPublished &&
      !isExternalLink(cleaned) &&
      existsSync(resolved) &&
      statSync(resolved).isDirectory() &&
      !existsSync(resolve(resolved, 'index.md')) &&
      !existsSync(resolve(resolved, 'README.md'))
    ) {
      failures.push(
        `${repoRelative(file)}: ${target} targets a directory without index.md and would 404 on the published site; ` +
          `link it as ${repoUrlFor(resolved)}`,
      )
    }
  })
})

if (failures.length > 0) {
  console.error(failures.join('\n'))
  process.exit(1)
}

console.log(`Markdown link check passed for ${markdownFiles.length} files.`)
