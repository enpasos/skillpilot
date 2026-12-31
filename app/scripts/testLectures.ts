/**
 * Checks the lectures as they are published: both languages say the same in the same order, every formula is set, every
 * link and picture leads somewhere, and every chapter that a course links to exists.
 */
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { SkillLandscape } from '../src/landscapeTypes'
import { deployLectures, LANGUAGES, lecturePath, LECTURES, renderLecture, type Language } from './deployLectures'
import { unitCourses } from './lib/unitCourses'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const ORIGIN = 'https://skillpilot.com'
const read = (...parts: string[]) => readFileSync(path.join(...parts), 'utf8')
const all = (source: string, pattern: RegExp) => [...source.matchAll(pattern)].map(match => match[1])

/** What a lecture consists of, without its words. German and English must agree in all of it. */
function outline(markdown: string) {
  const displayed = all(markdown, /^\$\$\n([\s\S]*?)\n\$\$$/gm)
  const running = markdown.replace(/^\$\$\n[\s\S]*?\n\$\$$/gm, '')
  // Words inside a formula, the decimal sign and the space between thousands belong to the language.
  const sign = (tex: string) => tex.replace(/\\text\{[^}]*\}/g, 'T').replace(/\\mathrm\{(?:klass|class)\}|class/g, 'K').replaceAll('\\mathrm{Ph}', '\\mathrm{ph}')
    .replace(/p_\{\\rm (?:oben|top)\}/g, 'p1').replace(/p_\{\\rm (?:unten|bottom)\}/g, 'p2')
    .replaceAll('{,}', '.').replace(/(\d)\\,(?=\d{3})/g, '$1').replaceAll('\\underbrace', '').replace(/[\s{}]+/g, '')
  // A block with its kind, its list items and the cells of its table rows.
  const block = (source: string) => [/^(?:#+ |<a id="[^"]+"|!\[|\$\$|\||>|- |\d+\. )/.exec(source)?.[0].replace(/\d+/, '1') ?? 'text',
    ...source.split('\n').filter(line => /^\s*(?:- |\d+\. |\|)/.test(line)).map(line => line.split('|').length)].join(' ')
  return {
    blocks: markdown.trim().split(/\n\s*\n/).map(source => block(source.trim())),
    displayed: displayed.map(sign),
    // The order of the words, and with it that of the formulas in a sentence, differs between the languages.
    inline: all(running, /(?<!\$)\$([^$\n]+)\$(?!\$)/g).map(sign).sort(),
    pictures: all(markdown, /\]\(figures\/([a-z0-9-]+)\.(?:de|en)\.svg\)$/gm),
    links: all(running, /(?<!!)\[[^\]]*\]\(([^)]+)\)/g)
      .map(target => target.replace(/^lecture\.(?:de|en)\.md$/, 'other language').replace(/(creativecommons\.org\/.*)deed\.de$/, '$1')),
  }
}

const target = mkdtempSync(path.join(tmpdir(), 'skillpilot-lectures-'))
try {
  deployLectures(target)
  const sitemap = read(ROOT, 'app/public/sitemap.xml')

  for (const lecture of LECTURES) {
    const source = path.join(ROOT, lecture.source)
    const course = unitCourses.find(entry => entry.landscapeId === lecture.landscapeId)
    assert(course, `${lecture.slug} belongs to no registered course`)
    const [german, english] = LANGUAGES.map(language => outline(read(source, `lecture.${language}.md`)))
    for (const part of ['blocks', 'displayed', 'inline', 'pictures', 'links'] as const) {
      assert.deepEqual(english[part], german[part], `${lecture.slug}: ${part} differ between German and English`)
    }

    const chapters = new Map<Language, Map<string, string>>()
    for (const language of LANGUAGES) {
      const name = `${lecture.slug}/${language}`
      const page = read(target, lecture.slug, language, 'index.html')
      const rendered = renderLecture(lecture, language)
      chapters.set(language, new Map(rendered.chapters.map(chapter => [chapter.id, chapter.title])))

      assert.match(page, new RegExp(`^<!doctype html>\\n<html lang="${language}">`))
      assert.equal(all(page, /(<h1[ >])/g).length, 1, `${name}: exactly one main heading`)
      const words = page.replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<math[\s\S]*?<\/math>/g, '').replace(/<[^>]+>/g, '')
      assert.doesNotMatch(words, /\$|\*\*|\]\(|\\|&lt;[a-z!/]/i, `${name}: Markdown, TeX or HTML is left in the text`)

      const ids = all(page, / id="([^"]+)"/g)
      assert.equal(new Set(ids).size, ids.length, `${name}: an id stands twice`)
      for (const id of all(page, / href="#([^"]+)"/g)) assert(ids.includes(id), `${name}: #${id} leads nowhere`)

      assert(!page.includes('loading="lazy"'), `${name}: a picture could be missing on paper`)
      const pictures = all(page, /<img src="([^"]+)"/g)
      assert.equal(pictures.length, german.pictures.length, `${name}: number of pictures`)
      for (const picture of pictures) {
        assert.match(picture, new RegExp(`^/lectures/${lecture.slug}/figures/[a-z0-9-]+\\.${language}\\.svg$`), `${name}: a picture of the other language`)
        const drawing = read(target, picture.replace('/lectures/', ''))
        assert(drawing.includes('CC BY 4.0'), `${picture} does not name its licence`)
        assert(!/<script|href="(?!#|data:image\/png;base64,)/.test(drawing), `${picture} loads something`)
      }
      for (const alternative of all(page, /<img [^>]*alt="([^"]*)"/g)) assert(alternative.length > 40, `${name}: a picture without a description`)

      const address = ORIGIN + lecturePath(lecture, language)
      assert(page.includes(`<link rel="canonical" href="${address}">`))
      for (const edition of LANGUAGES) {
        assert(page.includes(`<link rel="alternate" hreflang="${edition}" href="${ORIGIN}${lecturePath(lecture, edition)}">`))
      }
      assert(sitemap.includes(`<loc>${address}</loc>`), `${address} is missing in app/public/sitemap.xml`)
      assert(existsSync(path.join(ROOT, course.directory, 'static', lecture.preview[language])), `${name}: no preview picture`)
      const data = JSON.parse(all(page, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)[0]) as Record<string, unknown>
      assert.deepEqual([data.url, data.inLanguage, data.license, data.name],
        [address, language, 'https://creativecommons.org/licenses/by/4.0/', rendered.title])
    }

    const choice = read(target, lecture.slug, 'index.html')
    assert(choice.includes('<meta name="robots" content="noindex, follow">'), 'only the pages with a text belong into a search')
    assert(choice.includes(`location.replace('${lecturePath(lecture)}/'+l+location.hash)`), 'the chapter must survive the choice of the language')

    // A goal links to the address without a language, because one address serves both editions of a course.
    const catalog = JSON.parse(read(ROOT, course.directory, course.catalog)) as SkillLandscape
    const linked = catalog.goals.flatMap(goal => goal.resourceLinks ?? []).filter(link => link.url.includes('/lectures/'))
    for (const link of linked) {
      const [address, chapter] = link.url.split('#')
      assert.equal(address, ORIGIN + lecturePath(lecture), `${link.url} names no address without a language`)
      if (chapter === undefined) continue
      for (const [language, title] of [['de', link.title], ['en', link.titleEn]] as const) {
        const heading = chapters.get(language)?.get(chapter)
        assert(heading, `${link.url} names no chapter`)
        assert(title?.endsWith(heading), `${link.url}: the ${language} title is not the heading “${heading}”`)
      }
    }
    assert(linked.length > 0, `no goal of the course links to ${lecture.slug}`)
  }

  assert(read(target, '404.html').includes('<meta name="robots" content="noindex">'))
  const fonts = readdirSync(path.join(target, 'katex/fonts'))
  for (const font of all(read(target, 'katex/katex.min.css'), /url\(fonts\/([^)]+\.woff2)\)/g)) assert(fonts.includes(font), `${font} is missing`)
  console.log(`Lecture pages are complete: ${LECTURES.map(lecture => lecture.slug).join(', ')}`)
} finally {
  rmSync(target, { recursive: true, force: true })
}
