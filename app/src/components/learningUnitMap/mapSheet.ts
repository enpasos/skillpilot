/** One board of the learning map on one page A4, as a PDF file or on paper. Everything happens in the browser. */
export interface MapSheet {
  map: HTMLElement
  width: number
  height: number
  title: string
  /** The levels above the board, outermost first. */
  path: string[]
  legend: string
  language: string
}

/** A4 at 96 dots per inch, less one pixel against a second page. */
const LONG_SIDE = 1122, SHORT_SIDE = 793
/** 400 dots per inch keep the small type of a large board readable when zoomed. */
const LONG_SIDE_DOTS = 4677, SHORT_SIDE_DOTS = 3307

const SHEET_STYLE = `@media print{*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}}
html,body{margin:0;padding:0;background:#fff}
.lum-sheet.lum-app{height:auto;min-height:0;overflow:visible;display:flex;flex-direction:column;align-items:center;justify-content:space-between;background:#fff}
.lum-sheet header{width:100%;padding:24px 32px 0;font-size:13px;color:#62778b}
.lum-sheet header strong{display:block;margin-top:2px;font-size:22px;line-height:1.25;color:#26323d}
.lum-sheet-board{position:relative;flex-shrink:0;margin:22px 24px}
.lum-sheet .react-flow__viewport{position:absolute;inset:0;transform:none!important}
.lum-sheet .lum-node{width:100%}
.lum-sheet .lum-node-open,.lum-sheet .react-flow__handle{display:none!important}
.lum-sheet .lum-node .lum-node-main{padding-right:8px}
.lum-sheet footer{width:100%;display:flex;align-items:center;gap:8px;padding:0 32px 20px;font-size:12px;color:#62778b}
.lum-sheet footer span:last-child{margin-left:auto}`

const LEGEND_ARROW = '<svg width="30" height="10" viewBox="0 0 30 10"><path d="M0 5H22" stroke="#6f8193" stroke-width="1.5"/>'
  + '<path d="M21 1L29 5L21 9Z" fill="#6f8193"/></svg>'

/** html-to-image copies SVG without its computed styles, so the arrows would lose the colors of the board's tokens. */
const SVG_PROPERTIES = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin',
  'fill-opacity', 'stroke-opacity', 'opacity']

const familyName = (value: string) => value.replace(/["']/g, '').trim()

interface PreparedSheet {
  frame: HTMLIFrameElement
  document: Document
  style: HTMLStyleElement
  page: HTMLElement
  landscape: boolean
  pageWidth: number
  pageHeight: number
  scale: number
  name: string
}

/** Copies the drawn board into a hidden frame with the styles of the app and measures it for one page. */
async function prepareSheet({ map, width, height, title, path, legend, language }: MapSheet): Promise<PreparedSheet> {
  document.getElementById('learning-map-sheet')?.remove()
  const frame = document.createElement('iframe')
  frame.id = 'learning-map-sheet'
  frame.setAttribute('aria-hidden', 'true')
  frame.tabIndex = -1
  frame.style.cssText = `position:fixed;left:-20000px;top:0;width:${Math.ceil(Math.max(width + 48, height > width ? 560 : 900))}px;height:800px;border:0`
  ;(map.closest('dialog') ?? document.body).append(frame)
  try {
    const sheet = frame.contentDocument!
    sheet.documentElement.lang = language
    const styles = [...document.querySelectorAll<HTMLElement>('style, link[rel="stylesheet"]')].map(source => {
      const copy = sheet.importNode(source, true)
      const loaded = copy.tagName === 'LINK' ? new Promise(resolve => { copy.onload = resolve; copy.onerror = resolve }) : undefined
      sheet.head.append(copy)
      return loaded
    })
    const style = sheet.createElement('style')
    style.textContent = SHEET_STYLE
    sheet.head.append(style)
    const element = (name: string, className = '', text = '') => {
      const created = sheet.createElement(name)
      created.className = className
      created.textContent = text
      return created
    }
    const page = element('div', 'lum-sheet lum-app lum-app--contextual')
    const header = element('header', '', path.join(' › '))
    header.append(element('strong', '', title))
    const board = element('div', 'lum-sheet-board react-flow')
    board.style.width = `${width}px`
    board.style.height = `${height}px`
    board.append(sheet.importNode(map.querySelector('.react-flow__viewport')!, true))
    const footer = element('footer')
    footer.innerHTML = LEGEND_ARROW
    footer.append(element('span', '', legend), element('span', '', 'SkillPilot · skillpilot.com · CC BY 4.0'))
    page.append(header, board, footer)
    sheet.body.append(page)
    await Promise.all(styles)
    await sheet.fonts.ready

    // Upright or across, whichever shows the board larger; nothing grows beyond its own size.
    const neededWidth = Math.max(page.scrollWidth, width + 48), neededHeight = page.scrollHeight
    const landscape = Math.min(LONG_SIDE / neededWidth, SHORT_SIDE / neededHeight) >= Math.min(SHORT_SIDE / neededWidth, LONG_SIDE / neededHeight)
    const [pageWidth, pageHeight] = landscape ? [LONG_SIDE, SHORT_SIDE] : [SHORT_SIDE, LONG_SIDE]
    const scale = Math.min(1, pageWidth / neededWidth, pageHeight / neededHeight)
    const name = `SkillPilot ${language === 'en' ? 'learning map' : 'Lernkarte'} - ${title}`.replace(/[\\/:*?"<>|]+/g, ' ')
    page.style.width = `${Math.floor(pageWidth / scale)}px`
    page.style.height = `${Math.floor(pageHeight / scale) - 1}px`
    return { frame, document: sheet, style, page, landscape, pageWidth, pageHeight, scale, name }
  } catch (error) {
    frame.remove()
    throw error
  }
}

/** The fonts the sheet uses (KaTeX), embedded: html-to-image does not recognize them inside the frame. */
async function embeddedFonts(sheet: Document, families: ReadonlySet<string>): Promise<string> {
  const rules = [...sheet.styleSheets].flatMap(source => {
    try { return [...source.cssRules] } catch { return [] }
  }).filter((rule): rule is CSSFontFaceRule => rule.cssText.startsWith('@font-face'))
    .filter(rule => families.has(familyName(rule.style.getPropertyValue('font-family'))))
  const embedded = await Promise.all(rules.map(async rule => {
    const source = /url\(["']?([^"')]+\.woff2[^"')]*)["']?\)/.exec(rule.style.getPropertyValue('src'))?.[1]
    if (!source) return ''
    try {
      const file = await (await fetch(new URL(source, rule.parentStyleSheet?.href ?? location.href))).blob()
      const url = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(reader.error ?? new Error('The font could not be read'))
        reader.readAsDataURL(file)
      })
      return rule.cssText.replace(/src:[^;]+;/, () => `src: url(${url}) format("woff2");`)
    } catch {
      return '' // The sheet then uses the next font of the family.
    }
  }))
  return embedded.join('\n')
}

/** Saves the board as a PDF file, without a print dialog. */
export async function saveMapSheet(request: MapSheet): Promise<void> {
  const { frame, document: sheet, page, landscape, name } = await prepareSheet(request)
  try {
    const [{ toCanvas }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')])
    // Read all styles first, then write them: every write would make the browser compute them again.
    const families = new Set<string>()
    const colors: [SVGElement, string, string][] = []
    for (const element of page.querySelectorAll<HTMLElement | SVGElement>('*')) {
      const computed = frame.contentWindow!.getComputedStyle(element)
      if ('ownerSVGElement' in element && element.ownerSVGElement) {
        for (const property of SVG_PROPERTIES) colors.push([element, property, computed.getPropertyValue(property)])
      }
      for (const family of computed.fontFamily.split(',')) families.add(familyName(family))
    }
    for (const [element, property, value] of colors) element.style.setProperty(property, value)
    const image = await toCanvas(page, { pixelRatio: (landscape ? LONG_SIDE_DOTS : SHORT_SIDE_DOTS) / page.offsetWidth,
      backgroundColor: '#fff', fontEmbedCSS: await embeddedFonts(sheet, families) })
    const pdf = new jsPDF({ orientation: landscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4', compress: true })
    pdf.setProperties({ title: name, creator: 'SkillPilot' })
    // JPEG: jsPDF would have to unpack and pack a PNG of this size again, which takes several seconds.
    pdf.addImage(image.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, landscape ? 297 : 210, landscape ? 210 : 297)
    pdf.save(`${name}.pdf`)
  } finally {
    frame.remove()
  }
}

/** Opens the browser's print dialog with the board on one page. */
export async function printMapSheet(request: MapSheet): Promise<void> {
  const { frame, document: sheet, style, landscape, pageWidth, pageHeight, scale, name } = await prepareSheet(request)
  style.textContent += `@page{size:A4 ${landscape ? 'landscape' : 'portrait'};margin:0}
html,body{width:${pageWidth}px;height:${pageHeight}px;overflow:hidden}.lum-sheet.lum-app{zoom:${scale.toFixed(4)}}`
  // Browsers offer the title of the page as the file name.
  const title = document.title
  const printed = frame.contentWindow!
  let restored = false
  const restore = () => {
    if (restored) return
    restored = true
    if (document.title === name) document.title = title
    window.setTimeout(() => frame.remove(), 500)
  }
  sheet.title = name
  document.title = name
  printed.addEventListener('afterprint', restore)
  window.setTimeout(restore, 60000)
  printed.focus()
  printed.print()
}
