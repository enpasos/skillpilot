/**
 * Writes the lectures that belong to a course as finished pages into `app/public/lectures`.
 *
 *     tsx scripts/deployLectures.ts [target folder]
 *
 * A lecture is one Markdown file per language beside its course (`lecture.de.md`, `lecture.en.md`) with its pictures.
 * Each language gets one page that the server delivers complete, with every formula set by KaTeX. The address without a
 * language, `/lectures/<slug>`, is the one a goal links to. It leads on to the visitor's language and keeps the chapter.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { Children, createElement as h, isValidElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Markdown, { type Components, type Options } from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ROOT = path.resolve(APP, '..')
const ORIGIN = 'https://skillpilot.com'
const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/'
const PUBLISHER = 'SkillPilot'

export const LANGUAGES = ['de', 'en'] as const
export type Language = typeof LANGUAGES[number]

interface Lecture {
  slug: string
  /** Folder with the Markdown files and `figures/`, relative to the repository. */
  source: string
  landscapeId: string
  author: string
  modified: string
  /** Picture for a shared link: a published goal picture of the course. */
  preview: Record<Language, string>
  description: Record<Language, string>
}

export const LECTURES: readonly Lecture[] = [{
  slug: 'planck',
  source: 'curricula/DE/SkillPilot/Strahlungsgesetz/lecture',
  landscapeId: 'aebed442-a0f3-593b-aaa4-8d8bd48c8218',
  author: 'enpasos - Enterprise Patterns & Solutions GmbH',
  modified: '2026-12-31',
  preview: {
    de: '/assets/goal-visualizations/planck/three-factors.de.png',
    en: '/assets/goal-visualizations/planck/three-factors.png',
  },
  description: {
    de: 'Von der glühenden Kohle zur Temperatur der Sonne: Die Vorlesung leitet das Plancksche Strahlungsgesetz aus drei Faktoren her, mit Bildern und ohne Integrale. Frei nutzbar (CC BY 4.0).',
    en: 'From glowing coal to the temperature of the Sun: the lecture derives Planck’s radiation law from three factors, with pictures and without integrals. Free to use (CC BY 4.0).',
  },
}]

const TEXTS = {
  de: {
    language: 'Deutsch', locale: 'de_DE', kind: 'Vorlesung', use: 'Selbststudium', contents: 'Inhalt',
    course: 'Mit Pilot lernen', courseNote: 'Im Kurs erklärt dir Pilot jeden Schritt, und du rechnest selbst.',
    license: 'Text und Bilder: enpasos, CC BY 4.0. Du darfst sie mit Namensnennung nutzen, verändern und weitergeben.',
    imprint: 'Impressum', privacy: 'Datenschutz',
    missing: 'Diese Vorlesung gibt es nicht', missingLead: 'Die Adresse führt zu keiner Vorlesung.',
  },
  en: {
    language: 'English', locale: 'en_US', kind: 'Lecture', use: 'Self study', contents: 'Contents',
    course: 'Learn with Pilot', courseNote: 'In the course, Pilot explains every step to you, and you do the calculations yourself.',
    license: 'Text and pictures: enpasos, CC BY 4.0. You may use, change and share them if you give credit.',
    imprint: 'Legal notice', privacy: 'Privacy',
    missing: 'There is no such lecture', missingLead: 'This address leads to no lecture.',
  },
} as const

const CSS = `
:root{color-scheme:light dark;--bg:#fff;--ink:#0f172a;--soft:#475569;--line:#e2e8f0;--card:#f8fafc;--link:#0369a1;--go:#f59e0b;--go-ink:#1c1917}
@media (prefers-color-scheme:dark){:root{--bg:#0b1220;--ink:#e2e8f0;--soft:#94a3b8;--line:#1e293b;--card:#111a2c;--link:#7dd3fc}}
*{box-sizing:border-box}
html{scroll-padding-top:1rem}
body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.6 Inter,"Segoe UI",system-ui,-apple-system,sans-serif}
a{color:var(--link)}
header,main,footer{max-width:46rem;margin:0 auto;padding:0 1.1rem}
header{display:flex;justify-content:space-between;align-items:center;padding-top:.9rem;padding-bottom:.9rem;font-size:.9rem}
.brand{display:inline-flex;align-items:center;gap:.45rem;font-weight:650;color:var(--ink);text-decoration:none}
h1{margin:.6rem 0;font-size:clamp(1.7rem,5vw,2.4rem);line-height:1.2}
h2{margin:3.4rem 0 .8rem;font-size:1.6rem;line-height:1.3}
h2.part{margin-top:4.5rem;padding-top:1.2rem;border-top:3px solid var(--line);font-size:1.9rem}
h3{margin:2.1rem 0 .5rem;font-size:1.2rem;line-height:1.35}
h1,h2,h3{overflow-wrap:break-word}
@media (max-width:22rem){h1,h2,h3{hyphens:auto}}
p,ul,ol{margin:0 0 1.05rem}
ul,ol{padding-left:1.4rem}
li{margin:0 0 .55rem}
.byline{color:var(--soft);font-size:.92rem}
.byline em{font-style:normal}
.toc{margin:1.6rem 0 0;padding:.9rem 1.1rem;border:1px solid var(--line);border-radius:.7rem;background:var(--card);font-size:.95rem}
.toc h2,.toc h3{margin:0;font-size:1rem}
.toc h3{margin-top:.8rem;color:var(--soft);font-size:.92rem}
.toc ul{margin:.3rem 0 0;padding:0;list-style:none;columns:19rem;column-gap:2rem}
.toc li{margin:0;padding:.18rem 0;break-inside:avoid}
.toc a{text-decoration:none}
.toc a:hover{text-decoration:underline}
figure{margin:1.6rem 0}
.wide,.katex-display{position:relative;overflow-x:auto;overflow-y:hidden}
figure .wide{border:1px solid var(--line);border-radius:.6rem;background:#fff}
figure img{display:block;width:100%;min-width:38rem;height:auto}
figcaption{margin-top:.5rem;color:var(--soft);font-size:.88rem;line-height:1.45}
table{border-collapse:collapse;margin:0 auto 1.2rem;font-size:.95rem}
th,td{padding:.4rem .8rem;border-bottom:1px solid var(--line)}
th{border-bottom-width:2px;text-align:left}
blockquote{margin:1.6rem 0;padding:.9rem 1.2rem;border-left:4px solid var(--go);border-radius:0 .6rem .6rem 0;background:var(--card)}
blockquote p:last-child{margin:0}
.katex{font-size:1.08em}
.together,.katex.short{white-space:nowrap}
.together .katex:not(.short) .katex-html{white-space:normal}
.katex-display{margin:1.2rem 0;padding:.35rem 0}
.jump{display:flex;flex-wrap:wrap;gap:.3rem 1.6rem;font-size:.95rem}
.go{margin:3rem 0 1rem;padding:1.1rem 1.2rem;border:1px solid var(--line);border-radius:.7rem;background:var(--card)}
.go p{margin:0 0 .8rem}
.button{display:inline-block;padding:.65rem 1.1rem;border-radius:.6rem;background:var(--go);color:var(--go-ink);font-weight:650;text-decoration:none}
footer{margin-top:2.5rem;padding-top:1rem;padding-bottom:2rem;border-top:1px solid var(--line);color:var(--soft);font-size:.85rem}
footer a{color:var(--soft)}
/* On paper every chapter has its own page, as the author laid the lecture out. */
@media print{
:root{color-scheme:light;--bg:#fff;--ink:#000;--soft:#444;--line:#ccc;--card:#fff;--link:#000}
@page{size:A4;margin:14mm 18mm 13mm}
body{font-size:9.7pt;line-height:1.38}
header,.toc,.go,.jump,.back{display:none}
main,footer{max-width:none;padding-left:0;padding-right:0}
a{text-decoration:none}
h1{margin:0 0 .3rem;font-size:17pt}
h2{margin:0 0 .45rem;font-size:14pt;break-before:page}
h2.part{margin:0 0 .3rem;padding:0;border:0;font-size:12pt;color:var(--soft)}
h2.part+h2,.toc+h2{break-before:avoid}
h3{margin:.8rem 0 .25rem;font-size:10.6pt}
h2,h3{break-after:avoid}
p,ul,ol{margin-bottom:.5rem}
li{margin-bottom:.2rem}
figure{margin:.6rem 0}
figcaption{margin-top:.25rem;font-size:8pt}
figure img{min-width:0}
table{margin-bottom:.6rem}
th,td{padding:.18rem .6rem}
blockquote{margin:.6rem 0;padding:.4rem .8rem}
.katex-display{margin:.45rem 0;padding:.1rem 0}
figure,table,blockquote,.katex-display,li{break-inside:avoid}
.wide,.katex-display{overflow:visible}
footer{margin-top:1rem;padding:.4rem 0 0;font-size:8pt}
}
`.trim()

const LOGO = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" '
  + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/>'
  + '<polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>'
const NOTICE = '<!-- Generated artifact: app/scripts/deployLectures.ts. Do not edit by hand. -->'
const KATEX_VERSION = (JSON.parse(fs.readFileSync(path.join(APP, 'node_modules/katex/package.json'), 'utf8')) as { version: string }).version

const esc = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
/** A text for a machine or a screen reader: the formula stays readable, its TeX signs go. */
const plain = (text: string) => text.replace(/\$([^$]+)\$/g, (_, tex: string) => tex.replace(/[{}\\]/g, '')).replaceAll('**', '')

export const lecturePath = (lecture: Lecture, language?: Language) => `/lectures/${lecture.slug}${language ? `/${language}` : ''}`

interface Chapter { id: string; title: string; part: string }
type Node = { type: string; tagName?: string; properties?: Record<string, unknown>; value?: string; depth?: number; children?: Node[]; data?: { hName?: string; hProperties?: Record<string, unknown> }; position?: { start: { offset?: number }; end: { offset?: number } } }

const textOf = (node: Node): string => node.value ?? (node.children ?? []).map(textOf).join('')
const ANCHOR = /^<a id="([a-z][a-z0-9-]*)"><\/a>$/
const PICTURE = /^!\[([\s\S]+)\]\((figures\/([a-z][a-z0-9-]*)\.(de|en)\.svg)\)$/

/** Reads the structure of a lecture: `<a id>` names the heading below it, a picture alone in a paragraph is a figure with its caption. */
const structure = (source: string, chapters: Chapter[]) => () => (tree: Node) => {
  let id = '', part = '', titles = 0
  tree.children = (tree.children ?? []).filter(node => {
    const raw = source.slice(node.position?.start.offset, node.position?.end.offset)
    const anchor = ANCHOR.exec(raw)
    if (anchor) {
      id = anchor[1]
      return false
    }
    if (node.type === 'heading') {
      if (id && node.depth !== 2) throw new Error(`The anchor ${id} stands above a heading that no link can reach: ${raw}`)
      if (node.depth === 1 && titles++ > 0) {
        part = textOf(node)
        node.data = { hName: 'h2', hProperties: { className: 'part' } }
      } else if (node.depth === 2) {
        if (!id) throw new Error(`A chapter without an anchor: ${raw}`)
        chapters.push({ id, title: textOf(node), part })
        node.data = { hProperties: { id } }
      }
      id = ''
    } else if (id) {
      throw new Error(`The anchor ${id} stands above no heading`)
    }
    const picture = node.type === 'paragraph' ? PICTURE.exec(raw) : null
    if (picture) node.data = { hName: 'figure', hProperties: { 'data-caption': picture[1], 'data-file': picture[2] } }
    return true
  })
}

/** React writes the tags of a text as letters. */
const withoutHtml = () => (tree: Node) => {
  const visit = (node: Node) => {
    if (node.type === 'html') throw new Error(`HTML that no page shows: ${node.value}`)
    node.children?.forEach(visit)
  }
  visit(tree)
}

/** KaTeX writes a formula it does not understand in red and only reports it. */
const withoutRedFormulas = () => (_tree: Node, file: { messages: readonly { source?: string; cause?: unknown }[] }) => {
  const report = file.messages.find(message => message.source === 'rehype-katex')
  if (report) throw new Error('KaTeX cannot set a formula', { cause: report.cause })
}

const isFormula = (node: Node) => node.type === 'element' && String(node.properties?.className) === 'katex'
const text = (value: string): Node[] => value ? [{ type: 'text', value }] : []
/** So many signs of a formula fit on one line of a narrow phone together with a word. */
const SHORT_FORMULA = 22

/**
 * A short formula stays on one line, together with the comma after it and the bracket before it. A long one still breaks
 * at its signs.
 */
const keepPunctuation = () => (tree: Node) => {
  const visit = (node: Node) => {
    const joined: Node[] = [], rest = [...node.children ?? []]
    while (rest.length) {
      const child = rest.shift() as Node
      if (!isFormula(child)) {
        if (child.children) visit(child)
        joined.push(child)
        continue
      }
      const typeset = child.children?.find(part => String(part.properties?.className) === 'katex-html')
      if (!typeset) throw new Error('KaTeX sets a formula in another way than expected')
      if (textOf(typeset).length <= SHORT_FORMULA) child.properties = { className: ['katex', 'short'] }
      const before = joined.at(-1)?.type === 'text' ? /^([\s\S]*?)([([„“]*)$/u.exec(joined.at(-1)?.value ?? '') : null
      const after = rest[0]?.type === 'text' ? /^([,.;:!?)\]“”%]*)([\s\S]*)$/u.exec(rest[0].value ?? '') : null
      if (!before?.[2] && !after?.[1]) {
        joined.push(child)
        continue
      }
      if (before) joined.splice(-1, 1, ...text(before[1]))
      if (after) rest.splice(0, 1, ...text(after[2]))
      joined.push({ type: 'element', tagName: 'span', properties: { className: ['together'] },
        children: [...text(before?.[2] ?? ''), child, ...text(after?.[1] ?? '')] })
    }
    if (node.children) node.children = joined
  }
  visit(tree)
}

const PLUGINS: Options = { remarkPlugins: [remarkGfm, remarkMath, withoutHtml], rehypePlugins: [rehypeKatex, withoutRedFormulas, keepPunctuation] }

/** Width and height of a picture, so that a chapter does not move while the pictures above it load. */
function pictureSize(file: string): { width: number; height: number } {
  const box = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(fs.readFileSync(file, 'utf8').slice(0, 2000))
  if (!box) throw new Error(`${file} has no viewBox`)
  const width = 900
  return { width, height: Math.round(width * Number(box[2]) / Number(box[1])) }
}

/** Width and height stand in the first bytes of a PNG. */
function previewSize(lecture: Lecture, language: Language): { width: number; height: number } {
  const start = fs.readFileSync(path.join(ROOT, lecture.source, '../static', lecture.preview[language])).subarray(0, 24)
  return { width: start.readUInt32BE(16), height: start.readUInt32BE(20) }
}

export function renderLecture(lecture: Lecture, language: Language) {
  const folder = path.join(ROOT, lecture.source)
  const source = fs.readFileSync(path.join(folder, `lecture.${language}.md`), 'utf8')
  const chapters: Chapter[] = [], pictures: string[] = []
  const only = (children: ReactNode, test: (child: ReactNode) => boolean) =>
    Children.toArray(children).filter(child => typeof child !== 'string' || child.trim() !== '').every(test)
  const components: Components = {
    p: ({ children, node }) => {
      const links = only(children, child => isValidElement(child) && typeof (child.props as { href?: unknown }).href === 'string')
      const back = links && Children.toArray(children).length === 1
      const byline = node?.position?.start.offset !== undefined && /^\*[^*].*\]\(lecture\.(?:de|en)\.md\).*\*$/.test(source.slice(node.position.start.offset, node.position.end.offset))
      return h('p', { className: byline ? 'byline' : back ? 'back' : links ? 'jump' : undefined }, children)
    },
    a: ({ href = '', children }) => {
      const edition = /^lecture\.(de|en)\.md$/.exec(href)
      if (edition) return h('a', { href: lecturePath(lecture, edition[1] as Language), hrefLang: edition[1], lang: edition[1] }, children)
      if (href.startsWith('#')) return h('a', { href }, children)
      if (!href.startsWith('https://')) throw new Error(`A link that leads nowhere: ${href}`)
      return h('a', { href, target: '_blank', rel: 'noopener' }, children)
    },
    table: ({ children }) => h('div', { className: 'wide' }, h('table', null, children)),
    figure: props => {
      const { 'data-caption': caption, 'data-file': file } = props as unknown as { 'data-caption': string; 'data-file': string }
      pictures.push(file)
      return h('figure', null,
        // Every picture loads with the page: a browser may print one that waits to be scrolled to as an empty frame.
        h('div', { className: 'wide' }, h('img', {
          src: `/lectures/${lecture.slug}/${file}`, alt: plain(caption), ...pictureSize(path.join(folder, file)), decoding: 'async' })),
        // The picture carries the same words for a screen reader.
        h('figcaption', { 'aria-hidden': true }, h(Markdown, { ...PLUGINS, components: { p: ({ children }) => h('span', null, children) } }, caption)))
    },
  }
  const body = renderToStaticMarkup(h(Markdown, {
    ...PLUGINS, remarkPlugins: [remarkGfm, remarkMath, structure(source, chapters), withoutHtml], components }, source))
  const title = /^# (.+)$/m.exec(source)?.[1]
  if (!title) throw new Error(`lecture.${language}.md has no title`)
  return { title, body, chapters, pictures }
}

const head = (language: Language, title: string, description: string, robots: string, extra: string[]) => [
  '<!doctype html>', `<html lang="${language}">`, '<head>', NOTICE, '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  `<title>${esc(title)}</title>`, `<meta name="description" content="${esc(description)}">`, `<meta name="robots" content="${robots}">`,
  ...extra,
  '<link rel="icon" type="image/svg+xml" href="/favicon/favicon.svg">',
  '<link rel="icon" type="image/png" sizes="96x96" href="/favicon/favicon-96x96.png">',
  `<style>${CSS}</style>`, '</head>',
].join('\n')
const topBar = (links: string) => `<header><a class="brand" href="/">${LOGO}${PUBLISHER}</a><span>${links}</span></header>`
const legal = (language: Language) => `<p><a href="/imprint">${TEXTS[language].imprint}</a> · <a href="/privacy">${TEXTS[language].privacy}</a></p>`

function contents(chapters: readonly Chapter[], language: Language): string {
  const parts = [...new Set(chapters.map(chapter => chapter.part))]
  return `<nav class="toc" aria-labelledby="contents"><h2 id="contents">${TEXTS[language].contents}</h2>${parts.map(part =>
    `${part ? `<h3>${esc(part)}</h3>` : ''}<ul>${chapters.filter(chapter => chapter.part === part)
      .map(({ id, title }) => `<li><a href="#${id}">${esc(title)}</a></li>`).join('')}</ul>`).join('')}</nav>`
}

export function lecturePage(lecture: Lecture, language: Language): string {
  const texts = TEXTS[language], { title, body, chapters } = renderLecture(lecture, language)
  const url = ORIGIN + lecturePath(lecture, language), other: Language = language === 'de' ? 'en' : 'de'
  const description = lecture.description[language], preview = ORIGIN + lecture.preview[language], size = previewSize(lecture, language)
  const course = `/explorer?l=${lecture.landscapeId}&map=1`
  const resource = {
    '@context': 'https://schema.org', '@type': 'LearningResource', '@id': `${url}#lecture`, url, name: title, description, inLanguage: language,
    isAccessibleForFree: true, license: LICENSE_URL, learningResourceType: texts.kind, educationalUse: texts.use,
    author: { '@type': 'Organization', name: lecture.author }, publisher: { '@type': 'Organization', name: PUBLISHER, url: `${ORIGIN}/` },
    dateModified: lecture.modified, image: preview, isPartOf: { '@type': 'Course', name: title, url: ORIGIN + course, provider: { '@type': 'Organization', name: PUBLISHER } },
  }
  // "</" would end the script element early.
  const jsonLd = `<script type="application/ld+json">${JSON.stringify(resource).replaceAll('</', '<\\/')}</script>`
  const cut = body.indexOf('</h1>') + '</h1>'.length, afterByline = body.indexOf('</p>', cut) + '</p>'.length
  return [
    head(language, `${title} – ${texts.kind} | ${PUBLISHER}`, description, 'index, follow, max-image-preview:large', [
      `<link rel="canonical" href="${url}">`,
      ...LANGUAGES.map(edition => `<link rel="alternate" hreflang="${edition}" href="${ORIGIN}${lecturePath(lecture, edition)}">`),
      `<link rel="alternate" hreflang="x-default" href="${ORIGIN}${lecturePath(lecture, 'en')}">`,
      `<link rel="license" href="${LICENSE_URL}">`,
      `<meta property="og:site_name" content="${PUBLISHER}">`, '<meta property="og:type" content="article">',
      `<meta property="og:title" content="${esc(`${title} – ${texts.kind}`)}">`, `<meta property="og:description" content="${esc(description)}">`,
      `<meta property="og:url" content="${url}">`, `<meta property="og:locale" content="${texts.locale}">`,
      `<meta property="og:locale:alternate" content="${TEXTS[other].locale}">`,
      `<meta property="og:image" content="${preview}">`, `<meta property="og:image:width" content="${size.width}">`, `<meta property="og:image:height" content="${size.height}">`,
      '<meta name="twitter:card" content="summary_large_image">', jsonLd,
      `<link rel="stylesheet" href="/lectures/katex/katex.min.css?v=${KATEX_VERSION}">`,
    ]),
    '<body>',
    topBar(`<a href="${lecturePath(lecture, other)}" hreflang="${other}" lang="${other}">${TEXTS[other].language}</a>`),
    '<main>', body.slice(0, afterByline), contents(chapters, language), body.slice(afterByline),
    `<section class="go"><p>${esc(texts.courseNote)}</p><a class="button" href="${esc(course)}">${esc(texts.course)}</a></section>`,
    '</main>',
    `<footer><p>${esc(texts.license)}</p>${legal(language)}</footer>`,
    '</body>', '</html>', '',
  ].join('\n')
}

/** The address a goal links to. The rule for the language is that of the application (`LanguageContext`). */
export function languageChoicePage(lecture: Lecture): string {
  const { title } = renderLecture(lecture, 'en')
  const script = `(function(){var l='';try{l=localStorage.getItem('skillpilot_lang')||''}catch(e){}`
    + `if(l!=='de'&&l!=='en')l=/^de(-|$)/i.test(navigator.language||'de')?'de':'en';`
    + `location.replace('${lecturePath(lecture)}/'+l+location.hash)})()`
  return [
    head('en', `${title} | ${PUBLISHER}`, lecture.description.en, 'noindex, follow', [`<script>${script}</script>`]),
    '<body>', topBar(''), '<main>',
    ...LANGUAGES.map(language => {
      const text = renderLecture(lecture, language).title
      return `<p lang="${language}"><a class="button" href="${lecturePath(lecture, language)}" hreflang="${language}">${esc(text)} · ${TEXTS[language].language}</a></p>`
    }),
    '</main>', '</body>', '</html>', '',
  ].join('\n')
}

function missingPage(): string {
  return [
    head('en', `${TEXTS.en.missing} | ${PUBLISHER}`, TEXTS.en.missingLead, 'noindex', []),
    '<body>', topBar(''), '<main>',
    ...(['en', 'de'] as const).map(language => `<section lang="${language}"><h2>${TEXTS[language].missing}</h2><p>${TEXTS[language].missingLead}</p>${LECTURES.map(lecture =>
      `<p><a href="${lecturePath(lecture, language)}">${esc(renderLecture(lecture, language).title)}</a></p>`).join('')}</section>`),
    '</main>', '</body>', '</html>', '',
  ].join('\n')
}

export function deployLectures(target: string): void {
  for (const written of ['katex', ...LECTURES.map(lecture => lecture.slug)]) fs.rmSync(path.join(target, written), { recursive: true, force: true })
  const write = (name: string, text: string) => {
    const file = path.join(target, name)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, text, 'utf8')
  }
  const katex = path.join(APP, 'node_modules/katex/dist')
  fs.mkdirSync(path.join(target, 'katex/fonts'), { recursive: true })
  fs.copyFileSync(path.join(katex, 'katex.min.css'), path.join(target, 'katex/katex.min.css'))
  // Every browser that shows the page reads WOFF2, the first format the stylesheet names.
  for (const font of fs.readdirSync(path.join(katex, 'fonts')).filter(name => name.endsWith('.woff2'))) {
    fs.copyFileSync(path.join(katex, 'fonts', font), path.join(target, 'katex/fonts', font))
  }
  for (const lecture of LECTURES) {
    write(`${lecture.slug}/index.html`, languageChoicePage(lecture))
    for (const language of LANGUAGES) {
      write(`${lecture.slug}/${language}/index.html`, lecturePage(lecture, language))
      for (const picture of renderLecture(lecture, language).pictures) {
        const file = path.join(target, lecture.slug, picture)
        fs.mkdirSync(path.dirname(file), { recursive: true })
        fs.copyFileSync(path.join(ROOT, lecture.source, picture), file)
      }
    }
    console.log(`Lecture ${lecture.slug}: ${LANGUAGES.length} languages written to ${path.join(target, lecture.slug)}`)
  }
  write('404.html', missingPage())
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  deployLectures(path.resolve(process.argv[2] ?? path.join(APP, 'public/lectures')))
}
