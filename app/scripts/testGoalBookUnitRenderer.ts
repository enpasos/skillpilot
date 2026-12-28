import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import Ajv2020 from 'ajv/dist/2020.js'
import {
  goalBookPlainText,
  goalBookUnitThirdPartyNotices,
  inspectGoalBookUnitPdfArtifact,
  loadGoalBookUnitVisualizations,
  paginateGoalBookUnitPage,
  renderGoalBookMarkdown,
  renderGoalBookUnitHtml,
  writeGoalBookUnitPdf,
  type GoalBookUnitRenderOptions,
} from './goalBookUnitRenderer'
import { launchGoalBookBrowser } from './goalBookRenderer'
import { buildGoalBookUnitChaptersModel } from './goalBookModel'
import { addFormulaMaterialTitles, UNIT_FIXTURE_FIGURE, UNIT_FIXTURE_FIGURE_URL, unitChaptersFixtureInput, unitChaptersFixtureModel } from './testGoalBookUnitChaptersModel'

const sha256 = (value: string | Buffer) => `sha256:${createHash('sha256').update(value).digest('hex')}`
const SOLUTION = 'The secret solution: x = 7.'
// A goal text long enough for three A4 pages: paragraphs, a numbered list and a displayed formula.
const LONG_TEXT = [
  ...Array.from({ length: 9 }, (_, index) => `Paragraph ${index + 1}. ${'The learner can relate $A\\mathbf{x} = \\mathbf{b}$ to the columns of $A$ and explain each step. '.repeat(7)}`),
  '1. First item of a numbered list that runs on for a while.\n2. Second item.\n3. Third item.',
  '$$\nA = \\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix}\n$$',
  ...Array.from({ length: 9 }, (_, index) => `Closing paragraph ${index + 1}. ${'Each pivot is the first nonzero entry of its row after elimination. '.repeat(8)}`),
].join('\n\n')

// A tight list whose nested item is too long for the page: its parent line must survive the break.
const NESTED_TASK = [
  'Answer in order.',
  '',
  '1. Submit both answers, the value and its check:',
  `   - ${'The value comes from elimination and is checked by substituting it back into every equation of the system. '.repeat(45)}Last nested words.`,
  '   - Name the pivot columns.',
  '2. State the rank.',
].join('\n')

const model = unitChaptersFixtureModel((landscape) => {
  const goal = landscape.goals.find(({ id }) => id === 'a-2')!
  goal.description = LONG_TEXT
  const exam = landscape.goals.find(({ id }) => id === 'exam')!
  ;(exam.requires as string[]).push('task')
  ;(exam.examData as Record<string, unknown>).taskContent = NESTED_TASK
  // A text link to a passage the book prints counts in the notice.
  const first = landscape.goals.find(({ id }) => id === 'a-1')!
  first.description = `${String(first.description)} See [the lecture](https://ocw.mit.edu/lecture-1/).`
  // A unit with an opening and no page of its own keeps its chapter.
  const course = landscape as unknown as { programUnits: unknown[]; goalPlacements: unknown[] }
  course.programUnits.push({ id: 'u2', kind: 'learningUnit', label: 'Unit two', promise: 'Do two.', parentUnitId: 'part', order: 2 })
  course.goalPlacements.push({ goalId: 'o-2', unitId: 'u2', relation: 'own' })
  landscape.goals.push({ id: 'o-2', title: 'Goal o-2', description: 'Unit two opening.', type: 'atomic', semanticKind: 'orientation',
    contains: [], requires: [] })
  ;(landscape.goals.find(({ id }) => id === 'tree')!.contains as string[]).push('o-2')
})
const options: GoalBookUnitRenderOptions = {
  feedbackBaseUrl: 'https://skillpilot.com/lernziel-feedback',
  visualizations: new Map([[UNIT_FIXTURE_FIGURE_URL, {
    publicPath: UNIT_FIXTURE_FIGURE_URL, contentType: 'image/svg+xml' as const,
    body: Buffer.from(UNIT_FIXTURE_FIGURE), sha256: sha256(UNIT_FIXTURE_FIGURE),
  }]]),
}

// Plain text for the PDF outline and accessible names.
assert.equal(goalBookPlainText('Write a system as $A\\mathbf{x} = \\mathbf{b}$'), 'Write a system as Ax = b')
assert.equal(goalBookPlainText('Decide when $A^{\\mathrm T}A$ is invertible'), 'Decide when A^TA is invertible')
assert.equal(goalBookPlainText('Solve $\\mathbf{u}_{k+1} = A\\mathbf{u}_k$'), 'Solve u_(k+1) = Au_k')
assert.equal(goalBookPlainText('Find $\\det(A - \\lambda I) = 0$'), 'Find det (A - λ I) = 0')
assert.equal(goalBookPlainText('Derive $\\bar n=1/(e^{hf/(k_BT)}-1)$ and $\\bar{n}$'), 'Derive n\u0304=1/(e^(hf/(k_BT))-1) and n\u0304')
assert.throws(() => goalBookPlainText('Use $\\unknowncommand x$'), /No plain form for TeX command/u)

// Markdown and TeX through the Cockpit pipeline; raw HTML stays text, links stay on HTTPS.
assert.match(renderGoalBookMarkdown('One $x$.\n\n$$\nA = LU\n$$\n\n- item', 'fixture'), /<p>One <span class="katex">[\s\S]*class="katex-display"[\s\S]*<ul>/u)
assert.match(renderGoalBookMarkdown('Text <script>alert(1)</script>', 'fixture'), /&lt;script&gt;/u)
assert.throws(() => renderGoalBookMarkdown('[link](http://example.org)', 'fixture'), /outside HTTPS/u)
assert.throws(() => renderGoalBookMarkdown('Broken $\\frac{1$', 'fixture'), /invalid TeX/u)

// The book HTML: chapter introductions before their pages, figures by their bound digest, no solution.
const html = renderGoalBookUnitHtml(model, options)
const flowOrder = [...html.matchAll(/<section class="flow" data-flow="(chapter|goal)" data-id="([^"]+)"/gu)].map((match) => `${match[1]}:${match[2]}`)
assert.deepEqual(flowOrder, ['chapter:unit:part', 'chapter:unit:u1', 'goal:a-1', 'goal:a-2', 'goal:task', 'chapter:unit:u2', 'goal:link', 'goal:exam'])
assert.match(html, /data-id="unit:u2"[\s\S]*?Unit two opening\.[\s\S]*?<\/section>/u, 'a unit without a page keeps its chapter introduction')
assert.match(html, /class="md split-children chapter-promise"><p>Combine\.<\/p>/u, 'the promise opens its chapter')
assert.match(html, /Part opening: what the part builds towards\./u, 'the opening introduces its chapter')
assert.match(html, /<p class="assessment-facts"><span>6 points<\/span><span>Pass mark: 5 of 6 points<\/span><\/p>/u)
assert.match(html, /Solve the unit task\./u)
assert.equal(html.includes(SOLUTION), false, 'no solution and no scoring step reaches the PDF')
assert.match(html, /Lecture 1 · lecture page<\/a> <span class="passage-meta">· 02:27\.990–04:13\.790 · MIT OpenCourseWare · CC BY-NC-SA 4\.0<\/span><span class="passage-url">https:\/\/ocw\.mit\.edu\/lecture-1\/<\/span>/u)
assert.equal(html.includes('youtube'), false, 'the video twin of a passage stays online only')
assert.match(html, /<p class="unit-heading keep-with-next">Final review<\/p><ul class="passages"><li><a href="https:\/\/ocw\.mit\.edu\/lecture-9\/">Lecture 9 · Part review<\/a> <span class="passage-meta">· 00:09\.050–42:43\.470 · MIT OpenCourseWare · CC BY-NC-SA 4\.0<\/span>/u,
  'the top-level chapter prints its final review like a lecture passage')
assert.equal(/exam-key|exam_answers|ocw\.mit\.edu\/key\//u.test(html), false, 'no solution link reaches the PDF')
assert.deepEqual(goalBookUnitThirdPartyNotices(model), [{ provider: 'MIT OpenCourseWare', license: 'CC BY-NC-SA 4.0', linkCount: 3 }],
  'the notice counts every printed link: the passage, the final review and the link in a goal text')
assert.match(html, /Lecture passages and review material link to MIT OpenCourseWare \(CC BY-NC-SA 4\.0\)\. The linked material is not part of this book and not covered by its licence; it keeps its own terms\. SkillPilot is not affiliated with or endorsed by MIT OpenCourseWare\./u)
assert.match(html, /<img src="\/assets\/goal-visualizations\/fixture-course\/a-1\.svg" alt="A line\.">/u)

// The idea comic stands on its goal's page: title linking its page, the printable sheet, the printed address; no comic image.
const goalFlow = (source: string, goalId: string) => source.split('<section class="flow" ')
  .find((flow) => flow.startsWith(`data-flow="goal" data-id="${goalId}"`)) ?? ''
assert.match(goalFlow(html, 'a-1'), /<p class="unit-heading keep-with-next">Idea comic<\/p><ul class="passages"><li><a href="https:\/\/skillpilot\.com\/comics\/fixture-course\/u1\/a-1\/en">A comic on a-1<\/a> <span class="passage-meta">· <a href="https:\/\/skillpilot\.com\/comics\/fixture-course\/u1\/u1-01-a-1\.en\.oer\.pdf">Printable sheet \(PDF · CC BY 4\.0\)<\/a><\/span><span class="passage-url">https:\/\/skillpilot\.com\/comics\/fixture-course\/u1\/a-1\/en<\/span><\/li><\/ul>/u,
  'a goal with a comic prints its title, its sheet and its address')
assert.equal(html.split('>Idea comic<').length - 1, 1, 'a goal without a comic prints none')
assert.equal(goalFlow(html, 'a-2').includes('skillpilot.com/comics/'), false)
assert.equal(/thumb|\.webp/u.test(html), false, 'the book prints no comic image')

const mathLinksModel = unitChaptersFixtureModel(landscape => addFormulaMaterialTitles(landscape.goals))
const mathLinksHtml = renderGoalBookUnitHtml(mathLinksModel, options)
for (const [url, literalStart, literalEnd] of [
  ['https://ocw.mit.edu/lecture-1/', 'Lecture 1 · Solving', '&amp; comparing &lt;rows&gt; for $5'],
  ['https://ocw.mit.edu/lecture-9/', 'Lecture 9 · *Practice* with', '&lt;review&gt;'],
]) {
  const labels = [...mathLinksHtml.matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/gu)]
    .filter(match => match[1] === url).map(match => match[2])
  assert.ok(labels.some(label => label.includes(literalStart) && label.includes('class="katex"') && label.includes(literalEnd)),
    'the complete typeset source label remains inside its original link: ' + url)
}

// The German edition: the same book with German words; the MIT links say that they are English.
const germanInput = unitChaptersFixtureInput()
for (const goal of (germanInput.landscape as { goals: Array<{ resourceLinks?: Array<Record<string, unknown>> }> }).goals) {
  for (const link of goal.resourceLinks ?? []) if (link.provider === 'MIT OpenCourseWare') link.lang = 'en'
}
;(germanInput.landscape as { goals: Array<Record<string, unknown>> }).goals.forEach((goal) => {
  if (goal.id === 'task') Object.assign((goal.examData as { scoring: Record<string, unknown> }).scoring, { maxPoints: 6, passingPoints: 4.5 })
})
const germanModel = buildGoalBookUnitChaptersModel({ ...germanInput,
  config: { ...germanInput.config, bookId: 'fixture-course-book-de', title: 'Fixture-Kursbuch', language: 'de' } })
const germanHtml = renderGoalBookUnitHtml(germanModel, options)
assert.match(germanHtml, /<html lang="de-DE">/u)
for (const words of ['<p class="cover-kicker">Lernzielbuch</p>', 'Kapitel aus den Lerneinheiten des Kurses', '<dt>3 Lernziele, 2 Prüfungen</dt><dd>2 Kapitel</dd>',
  '<dt>Lizenz</dt><dd>Freies Bildungsmaterial unter CC BY 4.0', '<dt>Quellenangabe</dt>', '<dt>Abbildungen</dt>', '<dt>Offene Daten</dt>',
  'Vorspann 1 von 2', '>Zur Gliederung</a>', '>Zum Titel</a>', 'Gliederung</p>', 'Lernzielbeschreibung', 'Direkte Voraussetzungen',
  'Wird direkt vorausgesetzt von', 'Feedback zu diesem Lernziel', 'Zur Prüfung', 'Geprüfte Lernziele', '>Aufgabe</p>', 'In diesem Kapitel',
  '<span>Lernziel-ID</span>', '<span>Prüfungs-ID</span>', 'Ziel-Fingerprint <code>', 'Buch-Digest <code>', 'Fortsetzung · ', '>Seite <span',
  'aria-label="Kapitelpfad"', '<span class="kind">· Lerneinheit</span>', '<span class="kind">· Prüfung</span>', 'S.\u00a0000',
  'skillpilot.com/lernzielbuch?book=fixture-course-book-de', '>Ideen-Comic</p>',
  '<a href="https://skillpilot.com/comics/fixture-course/u1/a-1">Ein Comic zu a-1</a>',
  '<a href="https://skillpilot.com/comics/fixture-course/u1/u1-01-a-1.de.oer.pdf">Blatt zum Ausdrucken (PDF · CC BY 4.0)</a>']) {
  assert.ok(germanHtml.includes(words), `the German edition prints ${words}`)
}
assert.match(germanHtml, /<p class="assessment-facts"><span>6 Punkte<\/span><span>Bestanden ab 4,5 von 6 Punkten<\/span><\/p>/u,
  'German points with a decimal comma')
assert.match(germanHtml, /Vorlesungsabschnitte \(englisch\)<\/p><ul class="passages"><li><a href="https:\/\/ocw\.mit\.edu\/lecture-1\/">Lecture 1 · lecture page<\/a>/u,
  'a lecture keeps its MIT title under a heading that names its language')
assert.match(germanHtml, /Schlussrückblick \(englisch\)<\/p>/u)
assert.match(germanHtml, /Die verlinkten Vorlesungsabschnitte und das Übungsmaterial stammen von MIT OpenCourseWare \(CC BY-NC-SA 4\.0\), sind englischsprachig, gehören nicht zu diesem Buch und behalten ihre eigenen Bedingungen\. SkillPilot steht in keiner Verbindung zu MIT OpenCourseWare und wird von MIT OpenCourseWare nicht empfohlen\./u)
assert.equal(/Learning-goal|Direct prerequisites|Directly required|Pass mark|Linked lecture|Front matter|Back to cover|Open contents|Book digest|Goal fingerprint|continued ·|>Page |Licence|Chapter introduction|Idea comic|Printable sheet/u.test(germanHtml),
  false, 'no fixed English word remains in the German edition')
assert.equal(/\(englisch\)|englischsprachig|\(English\)|is in English/u.test(html), false, 'the English edition names no language for its English material')

const englishOnlyComic = buildGoalBookUnitChaptersModel({ ...germanInput, comics: germanInput.comics!.map((comic) => ({ ...comic, firstLanguage: 'en',
  pages: { en: comic.pages.en } })), config: { ...germanInput.config, bookId: 'fixture-course-book-de', language: 'de' } })
assert.match(renderGoalBookUnitHtml(englishOnlyComic, options), /<p class="unit-heading keep-with-next">Ideen-Comic \(englisch\)<\/p><ul class="passages"><li><a href="https:\/\/skillpilot\.com\/comics\/fixture-course\/u1\/a-1\/en">A comic on a-1<\/a>/u,
  'a comic only in another language names it')
const formulaComicInput = unitChaptersFixtureInput()
const formulaComic = buildGoalBookUnitChaptersModel({ ...formulaComicInput, comics: formulaComicInput.comics!.map((comic) => ({ ...comic,
  pages: Object.fromEntries(Object.entries(comic.pages).map(([lang, page]) => [lang, { ...page, title: 'The exponential $e^{At}$' }])) })) })
const formulaComicLink = goalFlow(renderGoalBookUnitHtml(formulaComic, options), 'a-1')
  .match(/<a href="https:\/\/skillpilot\.com\/comics\/fixture-course\/u1\/a-1\/en">([\s\S]*?)<\/a> <span class="passage-meta">/u)?.[1] ?? ''
assert.ok(formulaComicLink.includes('The exponential ') && formulaComicLink.includes('class="katex"') && !formulaComicLink.includes('$'),
  'a formula in a comic title is set by KaTeX, inside the link to the comic')

// The approved cover of the German course edition: the book's own notice names the lecturer, printed verbatim.
const APPROVED_NOTICE = 'Die verlinkten Vorlesungen von Prof. Gilbert Strang und das Übungsmaterial stammen von MIT OpenCourseWare (CC BY-NC-SA 4.0), sind englischsprachig, gehören nicht zu diesem Buch und behalten ihre eigenen Bedingungen. SkillPilot steht in keiner Verbindung zum MIT und wird vom MIT nicht empfohlen.'
const noticedHtml = renderGoalBookUnitHtml(buildGoalBookUnitChaptersModel({ ...germanInput, config: { ...germanInput.config,
  bookId: 'fixture-course-book-de', title: 'Fixture-Kursbuch', language: 'de', linkedMaterialNotice: APPROVED_NOTICE } }), options)
assert.ok(noticedHtml.includes(`<dt>Verlinktes Material</dt><dd>${APPROVED_NOTICE}</dd>`), 'the cover prints the approved notice verbatim')
assert.ok(noticedHtml.includes('<dt>Lizenz</dt><dd>Freies Bildungsmaterial unter CC BY 4.0; das gilt für die eigenen Inhalte von SkillPilot.'),
  'the licence sentence of the approved cover')
assert.throws(() => buildGoalBookUnitChaptersModel({ ...germanInput, config: { ...germanInput.config, language: 'de',
  linkedMaterialNotice: 'Die verlinkten Vorlesungen stammen vom MIT.' } }), /linkedMaterialNotice does not name MIT OpenCourseWare \(CC BY-NC-SA 4\.0\)/u,
'a book\'s own notice must name every provider and licence of its printed links')
assert.throws(() => renderGoalBookUnitHtml(model, { ...options, visualizations: new Map() }), /Figure of a-1 is not loaded/u)
assert.throws(() => renderGoalBookUnitHtml(unitChaptersFixtureModel((landscape) => {
  landscape.goals.find(({ id }) => id === 'a-1')!.description = 'Unknown $\\farc{1}{2}$ command.'
}), options), /invalid TeX/u)

// Figures load from the file their QA record names and must match the model's digest; SVG must be inert.
const root = mkdtempSync(join(tmpdir(), 'skillpilot-unit-renderer.'))
try {
  const qa = { records: [{ visualizationState: 'available', imageUrl: UNIT_FIXTURE_FIGURE_URL, publicAssetPath: `curricula/fixture/static${UNIT_FIXTURE_FIGURE_URL}` }] }
  const figurePath = join(root, `curricula/fixture/static${UNIT_FIXTURE_FIGURE_URL}`)
  mkdirSync(join(figurePath, '..'), { recursive: true })
  writeFileSync(figurePath, UNIT_FIXTURE_FIGURE)
  assert.equal((await loadGoalBookUnitVisualizations(model, qa, root)).get(UNIT_FIXTURE_FIGURE_URL)?.contentType, 'image/svg+xml')
  writeFileSync(figurePath, UNIT_FIXTURE_FIGURE.replace('</svg>', '<script>alert(1)</script></svg>'))
  await assert.rejects(loadGoalBookUnitVisualizations(model, qa, root), /not self-contained and inert/u)
  writeFileSync(figurePath, UNIT_FIXTURE_FIGURE.replace('black', 'red'))
  await assert.rejects(loadGoalBookUnitVisualizations(model, qa, root), /differs from the model's/u)
  await assert.rejects(loadGoalBookUnitVisualizations(model, { records: [] }, root), /No QA record names the file/u)

  // Two editions, two figures: each edition loads the file of the URL it selects.
  writeFileSync(figurePath, UNIT_FIXTURE_FIGURE)
  const englishFigure = UNIT_FIXTURE_FIGURE.replace('black', 'navy')
  const englishUrl = UNIT_FIXTURE_FIGURE_URL.replace('.svg', '.en.svg')
  writeFileSync(join(root, `curricula/fixture/static${englishUrl}`), englishFigure)
  const twoFigureInput = unitChaptersFixtureInput()
  Object.assign(((twoFigureInput.landscape as { goals: Array<Record<string, unknown>> }).goals.find(({ id }) => id === 'a-1')!
    .resourceLinks as Array<Record<string, unknown>>).find(({ type }) => type === 'goal-visualization')!, { urlEn: englishUrl })
  const ledger = twoFigureInput.goalVisualizationQa as { records: Array<Record<string, unknown>> }
  ledger.records.push({ ...ledger.records[0], language: 'en', imageUrl: englishUrl, publicAssetPath: `curricula/fixture/static${englishUrl}`, assetSha256: sha256(englishFigure) })
  twoFigureInput.goalVisualizationAssetDigests = { ...twoFigureInput.goalVisualizationAssetDigests, [englishUrl]: sha256(englishFigure) }
  const englishEdition = buildGoalBookUnitChaptersModel({ ...twoFigureInput, config: { ...twoFigureInput.config, language: 'en' } })
  const germanEdition = buildGoalBookUnitChaptersModel({ ...twoFigureInput, config: { ...twoFigureInput.config, bookId: 'fixture-de', language: 'de' } })
  const englishFigures = await loadGoalBookUnitVisualizations(englishEdition, ledger, root)
  const germanFigures = await loadGoalBookUnitVisualizations(germanEdition, ledger, root)
  assert.deepEqual([...englishFigures.keys(), ...germanFigures.keys()], [englishUrl, UNIT_FIXTURE_FIGURE_URL])
  assert.equal(englishFigures.get(englishUrl)?.body.toString('utf8'), englishFigure)
  assert.match(renderGoalBookUnitHtml(englishEdition, { ...options, visualizations: englishFigures }), new RegExp(`<img src="${englishUrl.replaceAll('.', '\\.')}"`, 'u'))
  assert.match(renderGoalBookUnitHtml(germanEdition, { ...options, visualizations: germanFigures }), /<img src="\/assets\/goal-visualizations\/fixture-course\/a-1\.svg"/u)
} finally {
  rmSync(root, { recursive: true, force: true })
}

// Fix the available height so the heading fits but the first unsplittable reference may not.
const checkNestedHeadings = async (executablePath: string) => {
  const browser = await launchGoalBookBrowser({ chromiumExecutablePath: executablePath })
  try {
    const page = await browser.newPage()
    await page.setContent(html)
    const prerequisiteTask = page.locator('.flow[data-id="task"] .relations section')
      .filter({ has: page.getByText('Directly required by', { exact: true }) })
    assert.equal(await prerequisiteTask.locator('a[href="#goal-exam"]').count(), 1, 'a real dependant on an assessment remains navigable')
    const terminalExam = page.locator('.flow[data-id="exam"]')
    assert.equal(await terminalExam.locator('.relations a[href="#goal-task"]').count(), 1, 'the terminal assessment still links to its prerequisite')
    assert.equal(await terminalExam.getByText('Directly required by', { exact: true }).count(), 0, 'an empty reverse list generates no terminal print section')
    const heading = '<p class="keep-with-next">Covered goals</p>'
    const list = '<ul><li><a>First goal</a></li><li><a>Second goal</a></li></ul>'
    const nested = (children: string) => `<section class="split-children">${children}</section>`
    const flow = (id: string, blocks: string) => `<section class="flow" data-id="${id}" data-flow="goal" data-anchor="${id}">
      <template class="first-header"></template><template class="running-header"></template><template class="sheet-footer"></template>
      <div class="flow-blocks">${blocks}</div></section>`
    await page.setContent(`<style>
      * { margin: 0; padding: 0; }
      .sheet-body { height: 100px; overflow: hidden; }
      .lead { height: 75px; }
      .keep-with-next { height: 20px; }
      li { list-style: none; }
      li a { display: block; height: 25px; }
    </style>
    ${flow('whole', '<div class="lead">Before</div>' + nested(heading + list))}
    ${flow('prefix', nested('<div class="lead">Before</div>' + heading + list))}
    ${flow('partial', '<div style="height:50px">Before</div>' + nested(heading + list))}`)
    const layout = await paginateGoalBookUnitPage(page)
    assert.deepEqual(layout.overflows, [])
    const sheets = await page.locator('.sheet-body').evaluateAll(elements => elements.map(element =>
      [...element.querySelectorAll('div, p, a')].map(node => node.textContent)))
    assert.deepEqual(sheets, [
      ['Before'], ['Covered goals', 'First goal', 'Second goal'],
      ['Before'], ['Covered goals', 'First goal', 'Second goal'],
      ['Before', 'Covered goals', 'First goal'], ['Second goal'],
    ], 'a nested heading shares a sheet with its first reference, including when a container has already split')
    await page.setContent(`<style>
      * { margin: 0; padding: 0; }
      .sheet-body { height: 100px; overflow: hidden; }
      ol { font: 10px/20px sans-serif; }
      .katex-display { display: block; height: 45px; }
    </style>
    ${flow('formula', nested('<ol><li>First</li><li style="height:55px">Second</li><li>\n<p><a href="#eq">Let</a></p>\n<span class="katex-display" id="eq">K</span><p>Prove it.</p></li></ol>'))}
    ${flow('prose', '<div style="height:55px">Before</div><ol><li><p>First line.<br>Second line.</p><span class="katex-display">L</span></li></ol>')}
    ${flow('tall', '<ol><li><p>Given</p><span class="katex-display" style="height:95px">M</span></li></ol>')}`)
    assert.deepEqual((await paginateGoalBookUnitPage(page)).overflows, [])
    const pages = (id: string) => page.locator(`[data-flow-anchor="${id}"] .sheet-body`)
    assert.deepEqual(await pages('formula').allTextContents(), ['FirstSecond', '\nLet\nKProve it.'])
    const third = pages('formula').nth(1)
    assert.equal(await third.locator('ol').getAttribute('start'), '3')
    assert.equal(await third.locator('li:not(.continued) a[href="#eq"]').count(), 1)
    assert.equal(await third.locator('#eq').count(), 1)
    assert.deepEqual(await pages('prose').allTextContents(), ['BeforeFirst line.Second line.', 'L'])
    assert.deepEqual(await pages('tall').allTextContents(), ['Given', 'M'])
    const math = (formula: string, label: string) => `<span class="katex" style="display:inline-block;height:44px"><math>${formula}</math><a href="#${label}">${label}</a></span>`
    const matrix = math('<mtable><mtr><mtd><mn>2</mn></mtd></mtr></mtable>', 'matrix')
    const scalar = math('<mfrac><mrow><mi>x</mi><mo>+</mo><mi>y</mi><mo>+</mo><mi>z</mi></mrow><mrow><mi>a</mi><mo>+</mo><mi>b</mi></mrow></mfrac>', 'scalar')
    const inline = (id: string, lead: string, equation: string) => flow(id,
      `<ol><li style="height:72px">Before</li><li>\n<p>${lead} ${equation} and explain this step.</p><p id="${id}">Check.</p></li></ol>`)
    await page.setContent(`<style>* { margin:0; padding:0; }
      .sheet-body { height:100px; overflow:hidden; }
      ol { font:10px/20px sans-serif; }</style>
      ${inline('matrix', 'Let', matrix)}${inline('scalar', 'Given', scalar)}`)
    assert.deepEqual((await paginateGoalBookUnitPage(page)).overflows, [])
    assert.deepEqual(await pages('matrix').allTextContents(), ['Before', '\nLet 2matrix and explain this step.Check.'])
    const moved = pages('matrix').nth(1)
    assert.equal(await moved.locator('ol').getAttribute('start'), '2')
    assert.equal(await moved.locator('li:not(.continued) a[href="#matrix"]').count(), 1)
    assert.match((await pages('scalar').allTextContents())[0], /Before\s+Given/u)
    assert.match((await pages('scalar').allTextContents())[1], /scalar and explain this step/u)
    await page.setContent(`<style>* { margin:0; padding:0; }
      .sheet-body { height:110px; overflow:hidden; }
      ol { font:10px/20px sans-serif; }
      .katex { width:100%; line-height:10px; }</style>
      ${flow('tall-inline', '<ol><li><p>Let ' + matrix.replace('height:44px', 'height:99px') + '</p></li></ol>')}`)
    assert.deepEqual((await paginateGoalBookUnitPage(page)).overflows, [])
    const tallInline = pages('tall-inline')
    assert.deepEqual((await tallInline.allTextContents()).map(s => s.trim()), ['Let', '2matrix'])
    assert.equal(await tallInline.nth(1).locator('li.continued .katex').count(), 1)
  } finally {
    await browser.close()
  }
}

// Chromium smoke: the long goal continues onto further pages with its running header.
const runChromiumChecks = async (required: boolean, renderPdf: boolean) => {
  const { chromium } = await import('playwright')
  if (!existsSync(chromium.executablePath())) {
    if (required) throw new Error(`Chromium is not installed at ${chromium.executablePath()}`)
    console.log('Unit goal-book Chromium smoke skipped: no browser')
    return
  }
  await checkNestedHeadings(chromium.executablePath())
  if (!renderPdf) return
  const directory = mkdtempSync(join(tmpdir(), 'skillpilot-unit-goal-book-pdf.'))
  try {
    const manifest = await writeGoalBookUnitPdf(model, join(directory, 'book.pdf'), options)
    const schema = JSON.parse(readFileSync(new URL('../../contracts/goal-book/v1/goal-book-render-manifest-v3.schema.json', import.meta.url), 'utf8'))
    const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema)
    assert.equal(validate(manifest), true, JSON.stringify(validate.errors))
    const longGoal = manifest.sheets.find(({ id }) => id === 'a-2')!
    assert.ok(longGoal.physicalPageCount >= 2, `the long goal continues (${longGoal.physicalPageCount} pages)`)
    assert.equal(manifest.continuedGoalPageCount, manifest.sheets.filter(({ kind, physicalPageCount }) => kind === 'goal' && physicalPageCount > 1).length)
    assert.deepEqual(manifest.sheets.map(({ kind, id }) => `${kind}:${id}`), flowOrder)
    assert.equal(manifest.physicalPageCount, manifest.frontMatterPageCount + manifest.sheets.reduce((sum, { physicalPageCount }) => sum + physicalPageCount, 0))
    const text = await import('node:child_process').then(({ execFileSync }) => execFileSync('pdftotext', ['-layout',
      '-f', String(longGoal.firstPhysicalPage + 1), '-l', String(longGoal.firstPhysicalPage + 1), join(directory, 'book.pdf'), '-'], { encoding: 'utf8' }))
    assert.match(text, /Goal a-2[\s\S]*continued · 2 \/ \d/u, 'a continuation page repeats the goal title as its running header')
    const exam = manifest.sheets.find(({ id }) => id === 'exam')!
    assert.ok(exam.physicalPageCount >= 2, 'the nested list breaks the exam onto a second page')
    const examText = (await import('node:child_process').then(({ execFileSync }) => execFileSync('pdftotext', ['-f', String(exam.firstPhysicalPage),
      '-l', String(exam.firstPhysicalPage + exam.physicalPageCount - 1), join(directory, 'book.pdf'), '-'], { encoding: 'utf8' }))).replace(/\s+/gu, ' ')
    assert.doesNotMatch(examText, /Directly required by/u, 'a terminal exam has no empty reverse-reference section in the printed PDF')
    assert.match(examText, /Direct prerequisites/u, 'the printed exam still shows its prerequisite navigation')
    assert.equal(examText.split('Submit both answers, the value and its check:').length - 1, 1, 'the parent line of a split list item survives exactly once')
    for (const words of ['Answer in order.', 'Last nested words.', 'Name the pivot columns.', 'State the rank.']) {
      assert.ok(examText.includes(words), `the split task keeps "${words}"`)
    }
    // The PDF check requires the comic links: a PDF without them does not pass for a model with a comic.
    const withoutComic = buildGoalBookUnitChaptersModel({ ...unitChaptersFixtureInput(), comics: [] })
    const withComic = buildGoalBookUnitChaptersModel(unitChaptersFixtureInput())
    const plainPdf = join(directory, 'without-comic.pdf')
    const plainManifest = await writeGoalBookUnitPdf(withoutComic, plainPdf, options)
    await assert.rejects(inspectGoalBookUnitPdfArtifact(plainPdf, withComic, plainManifest, options.feedbackBaseUrl),
      /missing link annotations: [^\n]*a-1->https:\/\/skillpilot\.com\/comics\/fixture-course\/u1\/a-1\/en, a-1->https:\/\/skillpilot\.com\/comics\/fixture-course\/u1\/u1-01-a-1\.en\.oer\.pdf/u)
    console.log(`Unit goal-book Chromium smoke passed: ${manifest.physicalPageCount} pages, long goal on ${longGoal.physicalPageCount}`)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}
const requireChromium = process.argv.includes('--chromium')
await runChromiumChecks(requireChromium, requireChromium || process.argv.includes('--chromium-if-installed'))
console.log('Goal-book unit renderer tests passed (plain outline text, Markdown and TeX, chapter introductions with their final review, assessment block without solution, lecture passages and notice, bound inert figures, the German words of a German edition).')
