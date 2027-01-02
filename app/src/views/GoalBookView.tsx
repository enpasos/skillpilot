import { LoaderCircle, Search, X } from 'lucide-react'
import { useEffect, useLayoutEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BackLink } from '../components/BackLink'
import { COURSE_SIGNS } from '../components/courseBox/courseSigns'
import { AboutBook } from '../components/goalBook/AboutBook'
import { BookBlock } from '../components/goalBook/BookBlock'
import { bookCopy, landName } from '../components/goalBook/bookCopy'
import { BookPart } from '../components/goalBook/BookPart'
import { BookSearch } from '../components/goalBook/BookSearch'
import { BookShelf } from '../components/goalBook/BookShelf'
import { useBookFile } from '../components/goalBook/useBookFile'
import { PublicLandingFooter } from '../components/PublicLandingFooter'
import { StartPageBar } from '../components/StartPageBar'
import { useLanguage } from '../contexts/LanguageContext'
import { bookAddress, cardTitle, contentsUrl, extentOf, LANDS, readBookAddress, shortId, type BookAddress, type BookContents, type Land, type Language } from '../utils/goalBook'
import { goalBookDefinitionById } from '../utils/goalBookPublicationRegistry'
import { courseLook, courseName, schoolSubjectTitle } from '../utils/publicLearningMap'
import '../components/courseBox/courseBox.css'
import '../components/learningStart/learningStart.css'
import '../components/trainer/trainer.css'
import '../components/goalBook/book.css'

/** What the browser tab, a bookmark and a printed file are called. */
function useTitle(...names: (string | undefined)[]) {
  const title = [...names.filter(Boolean), 'SkillPilot'].join(' | ').replaceAll('$', '')
  useEffect(() => { document.title = title }, [title])
}

/** The open book: its name, the search, the thumb index with the grades, and the part or the block that is open. */
function OpenBook({ bookId, address, language }: { bookId: string; address: BookAddress; language: Language }) {
  const copy = bookCopy[language], navigate = useNavigate(), { hash, key } = useLocation(), { land, find } = address
  const { value: book, failed, retry } = useBookFile<BookContents>(contentsUrl(bookId, language))
  const { landscapeId, subtitle } = goalBookDefinitionById(bookId)!, look = courseLook(landscapeId)!, Sign = COURSE_SIGNS[look], name = courseName(landscapeId, language)!
  const all = book?.parts.flatMap(part => part.sections.flatMap(section => section.blocks.map(card => ({ part, section, card }))))
  const wished = address.block ? shortId(address.block) : address.goal && book?.places[shortId(address.goal)], at = find ? -1 : all?.findIndex(({ card }) => shortId(card.id) === wished) ?? -1, open = all?.[at]
  const part = open?.part ?? book?.parts.find(({ id }) => id === address.part) ?? book?.parts[0], turned = find ? 'find' : open?.card.id ?? part?.id
  const lost = Boolean(book && !find && (address.block || address.goal) && !open)
  const extent = all && extentOf(all.map(({ card }) => card))
  useTitle(find ? `${copy.search}: ${find}` : open && cardTitle(open.card), find || open || !part ? name : `${name}, ${part.title}`, copy.paperBook)
  // A part begins at its top, and on the way back from a block at the box of that block.
  useLayoutEffect(() => {
    if (!part || open || find) return
    const box = document.getElementById(hash.slice(1))
    if (box) box.scrollIntoView({ block: 'center' })
    else window.scrollTo(0, 0)
  }, [part, open, find, hash, key])
  const go = (change: Partial<BookAddress>, replace = false) => navigate(bookAddress({ ...address, book: bookId, ...change }), { replace })
  return <div className="book" data-look={look} data-open={open ? 'block' : undefined} data-testid="goal-book">
    <header className="book-head">
      <span className="lum-course-sign"><Sign size={28} strokeWidth={1.8} aria-hidden="true" /></span>
      <div><h1 className="tr-title"><Link to={bookAddress({ book: bookId, land })}>{name}</Link></h1>
        <p>{extent && copy.inBlocks(extent.goals, extent.blocks)}</p>{subtitle && <p>{subtitle[language]}</p>}</div>
      <div className="book-tools">
        <label className="book-search"><Search size={18} aria-hidden="true" /><input type="search" value={find ?? ''} placeholder={copy.search} title={copy.searchHint} aria-label={copy.search}
          onChange={({ target }) => go({ find: target.value || undefined, ...target.value ? { block: undefined, goal: undefined } : {} }, find !== undefined || !target.value)} />
          {find && <button type="button" aria-label={copy.clear} onClick={() => go({ find: undefined })}><X size={17} aria-hidden="true" /></button>}</label>
        {schoolSubjectTitle(landscapeId, language) && <label className="book-land"><span>{copy.land}</span><select value={land ?? ''} onChange={({ target }) => go({ land: (target.value || undefined) as Land | undefined }, true)}>
          <option value="">{copy.everyLand}</option>
          {LANDS.map(one => <option key={one} value={one}>{landName(one, language)}</option>)}
        </select></label>}
      </div>
    </header>
    <div className="book-open">
      <nav className="book-register" aria-label={copy.register}>{book?.parts.map(one => <Link key={one.id} to={bookAddress({ book: bookId, part: one.id, land })} title={one.title} aria-label={one.title}
        aria-current={!find && one === part ? 'page' : undefined}>{one.short}</Link>)}</nav>
      <main key={turned} className="book-page">
        {!book || !part ? failed ? <p className="ls-error">{copy.failed} <button type="button" onClick={retry}>{copy.retry}</button></p>
          : <p className="ls-opening"><LoaderCircle size={20} className="animate-spin" aria-hidden="true" />{copy.opening}</p>
          : find ? <BookSearch book={book} find={find} land={land} language={language} />
          : open ? <BookBlock book={book} {...open} goal={address.goal} land={land} language={language} neighbours={{ previous: all![at - 1]?.card, next: all![at + 1]?.card }} />
          : <>{lost && <p className="ls-error">{copy.missing}</p>}<BookPart book={book} part={part} land={land} language={language} /></>}
      </main>
    </div>
    {book && <details className="book-about"><summary>{copy.about}</summary><div><AboutBook book={book} language={language} /></div></details>}
  </div>
}

function Shelf({ language }: { language: Language }) {
  useTitle(bookCopy[language].shelf)
  return <BookShelf language={language} />
}

/** The learning goal books: the shelf with all subjects, and the book that the address names. */
export function GoalBookView() {
  const { language: chosen } = useLanguage(), language = chosen === 'en' ? 'en' : 'de', { search, hash } = useLocation(), address = readBookAddress(search, hash)
  return <div className="learning-start-page lum-palette relative flex min-h-screen flex-col items-center px-4 pt-3 pb-5 text-text-primary transition-colors sm:px-8 sm:pt-4 lg:px-10">
    <StartPageBar titled />
    <div className="ls">
      <div className="ls-top"><BackLink className="ls-back" route="/lernzielbuch" destination={address.book ? 'allBooks' : undefined} /></div>
      {address.book ? <OpenBook key={address.book} bookId={address.book} address={address} language={language} /> : <Shelf language={language} />}
    </div>
    <PublicLandingFooter language={language} />
  </div>
}
