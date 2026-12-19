#!/usr/bin/env node
// Typesets TeX with the application's KaTeX, for the idea comics (scripts/comic_tex.py).
//
// Reads a JSON array on stdin. Each item is a TeX string, set inline, or {"tex": "…", "display": true}
// for a displayed formula. Writes a JSON array of the same length: {"html": "…"} where KaTeX set the
// formula, {"error": "…"} where it refused it, so that the caller can name the text it came from.
// One call typesets a whole build. SPDX-License-Identifier: Apache-2.0

import { createRequire } from 'node:module'

const require = createRequire(new URL('../app/package.json', import.meta.url))
const katex = require('katex')

let input = ''
for await (const chunk of process.stdin) input += chunk
const items = JSON.parse(input)
if (!Array.isArray(items)) throw new Error('render_katex.mjs expects a JSON array on stdin')

const results = items.map((item) => {
  const tex = typeof item === 'string' ? item : item.tex
  const displayMode = typeof item === 'object' && item !== null && item.display === true
  try {
    return { html: katex.renderToString(tex, { displayMode, output: 'htmlAndMathml', throwOnError: true, strict: 'error' }) }
  } catch (error) {
    return { error: String(error?.message ?? error) }
  }
})
process.stdout.write(JSON.stringify(results))
