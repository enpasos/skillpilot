import { Link } from 'react-router-dom'
import { bookAddress, cardTitle, searchBook, searchUrl, shortId, type BookContents, type Land, type Language, type SearchEntry } from '../../utils/goalBook'
import { InlineMathText } from '../InlineMathText'
import { bookCopy } from './bookCopy'
import { useBookFile } from './useBookFile'

const SHOWN = 40

/** What the book says about the words of the reader, each result with the block where it stands. */
export function BookSearch({ book, find, land, language }: { book: BookContents; find: string; land?: Land; language: Language }) {
  const copy = bookCopy[language], { value: entries, failed, retry } = useBookFile<SearchEntry[]>(searchUrl(book.bookId, language))
  if (!entries) return failed ? <p className="ls-error">{copy.failed} <button type="button" onClick={retry}>{copy.retry}</button></p> : <p className="ls-opening">{copy.opening}</p>
  const found = searchBook(entries, find), blocks = new Map(book.parts.flatMap(part => part.sections.flatMap(section => section.blocks.map(block => [shortId(block.id), { part, block }] as const))))
  return <>
    <header className="book-part-head"><p role="status">{copy.found(found.length)}</p></header>
    <ul className="book-results">{found.slice(0, SHOWN).map(([id, kind, title, text]) => {
      const alone = kind === 0 || kind === 3, spot = blocks.get(alone ? id : book.places[id])
      return spot && <li key={`${kind}${id}`} data-kind={kind}>
        <Link to={bookAddress({ book: book.bookId, land, ...alone ? { block: id } : { goal: id } })}>
          <small>{copy.kinds[kind]} · {spot.part.title}{!alone && <> · <InlineMathText text={cardTitle(spot.block)} /></>}</small>
          <strong><InlineMathText text={title} /></strong><span><InlineMathText text={text} /></span>
        </Link>
      </li>
    })}</ul>
    {found.length > SHOWN && <p>{copy.moreFound(found.length - SHOWN)}</p>}
  </>
}
