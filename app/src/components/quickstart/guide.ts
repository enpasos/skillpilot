/**
 * The guide is written once, in docs/quickstart, and also read on GitHub and on the documentation site. The page only
 * gives its parts their places: the opening with the film, the numbered steps, and what belongs to another coach.
 */
export interface GuideSection { id: string; number: string | null; title: string; text: string }
export interface Guide {
  title: string
  lead: string
  film: { picture: string; alt: string; label: string }
  sections: readonly GuideSection[]
}

/** The address of a heading, as GitHub and the documentation site build it. */
const addressOf = (heading: string) => heading.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/gu, '-')
const FILM = /^\[!\[([^\]]*)\]\(([^)]+)\)\s*▶\s*([^\]]+)\]\(\S+#video\)$/mu

export function readGuide(markdown: string): Guide {
  const [opening, ...sections] = markdown.split(/^## /mu), title = /^# (.+)$/mu.exec(opening)?.[1], film = FILM.exec(opening)
  if (!title || !film || sections.length === 0) throw new Error('The quickstart needs a title, its film and its steps')
  return {
    title, lead: opening.replace(`# ${title}`, '').replace(film[0], '').trim(),
    film: { alt: film[1], picture: film[2], label: film[3].trim() },
    sections: sections.map(section => {
      const heading = section.split('\n', 1)[0].trim(), [, number = null, name] = /^(?:(\d+)\.\s+)?(.+)$/u.exec(heading)!
      return { id: addressOf(heading), number, title: name, text: section.slice(section.indexOf('\n')).trim() }
    }),
  }
}

/** A part of the text, as the Markdown renderer hands it over. */
export interface Piece { type: string; value?: string; tagName?: string; properties?: Record<string, unknown>; children?: Piece[] }
/** What stands side by side: the words, the picture to which they lead, and the hints below the words. */
interface Row { words: Piece[]; picture?: Piece; hints: Piece[] }

const box = (tagName: string, className: string, children: Piece[]): Piece => ({ type: 'element', tagName, properties: { className: [className] }, children })
/** The paragraph that holds nothing but this element. */
const holdsOnly = ({ tagName, children }: Piece, inside: string) => tagName === 'p' && children?.length === 1 && children[0].tagName === inside
/** Between the blocks stand line breaks that mean nothing. */
const blocks = ({ children = [] }: Piece) => children.filter(({ type, value }) => type !== 'text' || value?.trim())
const partsOf = ({ words, picture, hints }: Row) => [...words.length ? [box('div', 'qs-words', words)] : [], ...picture ? [picture] : [], ...hints.length ? [box('div', 'qs-hints', hints)] : []]

function besideEachOther(pieces: readonly Piece[]) {
  const rows: (Row | Piece)[] = []
  let row: Row | null = null
  /** New words or a second picture begin a new row. */
  const open = () => { if (!row || row.picture || row.hints.length) { row = { words: [], hints: [] }; rows.push(row) } return row }
  for (const piece of pieces) {
    const current = row as Row | null
    if (piece.tagName === 'ol') { rows.push(moves(piece)); row = null }
    else if (holdsOnly(piece, 'img')) open().picture = box('figure', 'qs-picture', piece.children!)
    else if (holdsOnly(piece, 'em') && current?.picture) current.picture.children!.push(box('figcaption', 'qs-caption', piece.children![0].children!))
    else if (piece.tagName === 'blockquote') (current ?? open()).hints.push(piece)
    else open().words.push(piece)
  }
  return rows
}
/** Every move of a list has its words and perhaps a picture, which reaches over the moves before it that have none. */
function moves(list: Piece): Piece {
  let from = 1
  const children = blocks(list).map((move, index) => {
    const long = move.children!.some(({ tagName }) => tagName === 'p'), row = long ? besideEachOther(blocks(move))[0] as Row : { words: move.children!, hints: [] }
    if (row.picture) { row.picture.properties = { ...row.picture.properties, style: `--moves: ${from} / ${index + 2}` }; from = index + 2 }
    return { ...move, children: partsOf(row) }
  })
  return { ...list, properties: { ...list.properties, className: ['qs-moves', ...from > 1 ? ['qs-pictured'] : []] }, children }
}

/** Puts every picture of a section beside the text that leads to it. */
export const withPicturesBeside = () => (page: Piece) => {
  page.children = besideEachOther(blocks(page)).map(row => 'words' in row ? box('div', 'qs-row', partsOf(row)) : row)
}
