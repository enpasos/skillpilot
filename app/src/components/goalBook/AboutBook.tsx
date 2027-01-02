import { Link } from 'react-router-dom'
import type { BookContents, Language } from '../../utils/goalBook'
import { bookCopy } from './bookCopy'

/** Where the book comes from and what a reader may do with it, the same on the screen and on paper. */
export function AboutBook({ book, language }: { book: BookContents; language: Language }) {
  const copy = bookCopy[language]
  return <>
    <p>{book.curricula && `${copy.shared} `}{copy.solutions}</p>
    <p>{copy.review} <Link to="/curricula">{copy.checked}</Link></p>
    <p>{copy.licence} {copy.credit(book.title)}, <a rel="license" href={copy.licenceUrl}>CC BY 4.0</a>. {copy.scope}</p>
    {book.linked.map(({ from, licence }) => <p key={from}>{copy.linked(from, licence)}</p>)}
    <p>{copy.pictures}</p>
    <p><Link to="/legal">{copy.legal}</Link> · <a href="https://github.com/enpasos/skillpilot">{copy.data}</a></p>
  </>
}
