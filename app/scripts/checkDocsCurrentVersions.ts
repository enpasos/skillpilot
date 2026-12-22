import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Pages that state the current plugin version in a fixed place. The manifest is
// the source; a new version fails here until the pages name it. Versions in the
// history of a page are not checked.
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const read = (path: string) => readFileSync(resolve(repoRoot, path), 'utf8')

const manifest = 'ai/openai plugin/skillpilot-coach/.codex-plugin/plugin.json'
const statements: Array<{ page: string; pattern: RegExp }> = [
  { page: 'docs/deploy/openai-plugin-v1-release.en.md', pattern: /^\| Current package state \| `([^`]+)`/gmu },
  { page: 'docs/deploy/openai-plugin-v1-release.md', pattern: /^\| aktueller Paketstand \| `([^`]+)`/gmu },
  { page: 'docs/deploy/openai-plugin-v1-release.en.md', pattern: /skillpilot-coach-(\d+\.\d+\.\d+)-submission\.zip/gu },
  { page: 'docs/deploy/openai-plugin-v1-release.md', pattern: /skillpilot-coach-(\d+\.\d+\.\d+)-submission\.zip/gu },
  { page: 'docs/deploy/openai-plugin-v1-submission.en.md', pattern: /\*\*Local candidate\*\* `([^`]+)`/gu },
  { page: 'docs/deploy/openai-plugin-v1-submission.md', pattern: /\*\*Lokaler Paketkandidat\*\* `([^`]+)`/gu },
]

const version = (JSON.parse(read(manifest)) as { version: string }).version
const failures = statements.flatMap(({ page, pattern }) => {
  const found = [...read(page).matchAll(pattern)].map((match) => match[1])
  if (found.length === 0) return [`${page}: no current version found for ${pattern.source}`]
  return found
    .filter((stated) => stated !== version)
    .map((stated) => `${page}: states ${stated} as current, but ${manifest} is ${version}`)
})

if (failures.length > 0) {
  console.error(failures.join('\n'))
  process.exit(1)
}

console.log(`Current plugin version ${version} is stated in ${statements.length} places.`)
