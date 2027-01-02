import { COURSE_SIGNS } from '../courseBox/courseSigns'
import { CourseArt } from '../courseBox/CourseArt'
import { InlineMathText } from '../InlineMathText'
import { courseLook } from '../../utils/publicLearningMap'
import { extentOf, type BookContents, type BookPage, type Language, type PartCard, type SectionCard } from '../../utils/goalBook'
import { BlockBody, BlockOpening } from './BookBlock'
import { AboutBook } from './AboutBook'
import { bookCopy } from './bookCopy'

/** A folder opens with its question before its first building block. It goes on after the folders inside it without one. */
function Folder({ section, first }: { section: SectionCard; first: boolean }) {
  return section.title ? <header className="paper-folder">
    {section.path && <p>{section.path.join(' › ')}</p>}
    <p className="paper-folder-title"><InlineMathText text={section.title} /></p>
    {section.question && first && <p className="book-question"><InlineMathText text={section.question} /></p>}
  </header> : null
}

/**
 * A whole grade, half-year or part of a course on paper: the cover, the contents, and every building block from the top of a page. The pages
 * of the contents are known only after a first print (app/scripts/goalBooks/printBooks.ts), and so are the blocks that
 * stand `close` because only their last lines need another page.
 */
export function BookPaper({ book, part, page, language, numbers = {}, close = [] }: {
  book: BookContents; part: PartCard; page: BookPage; language: Language; numbers?: Readonly<Record<string, number>>; close?: readonly string[]
}) {
  const copy = bookCopy[language], look = courseLook(book.landscapeId)!, Sign = COURSE_SIGNS[look], cards = part.sections.flatMap(section => section.blocks)
  const extent = extentOf(cards), blocks = new Map(page.blocks.map(block => [block.id, block]))
  const begins = (index: number) => !part.sections.slice(0, index).some(({ id }) => id === part.sections[index].id)
  return <article className="lum-palette"><div className="book book-paper" data-look={look}>
    <section className="paper-cover">
      <CourseArt look={look} />
      <p className="paper-brand">SkillPilot · {copy.paperBook}</p>
      <div>
        <span className="lum-course-sign"><Sign size={56} strokeWidth={1.7} aria-hidden="true" /></span>
        <h1>{book.title}<small><InlineMathText text={part.title} /></small></h1>
        {extent.blocks > 0 && <p>{copy.inBlocks(extent.goals, extent.blocks)}</p>}
      </div>
      <p>{part.id === 'X' ? copy.extensions : part.id === 'Q4' ? copy.abitur : copy.paperText}</p>
      <p>{copy.online}</p>
    </section>
    <nav className="paper-contents" aria-label={copy.contents}>
      <h2>{copy.contents}</h2>
      {part.sections.map((section, index) => <section key={section.blocks[0].id}>
        {section.title && <h3><InlineMathText text={section.title} />{!begins(index) && <small> {copy.goesOn}</small>}</h3>}
        <ol>{section.blocks.map(card => <li key={card.id}><a href={`#baustein-${card.id}`}><b>{card.number}</b><span><InlineMathText text={card.title} /></span><i>{numbers[`baustein-${card.id}`]}</i></a></li>)}</ol>
      </section>)}
    </nav>
    {part.sections.flatMap((section, index) => section.blocks.map((card, at) => <section key={card.id} id={`baustein-${card.id}`} className="paper-block book-sheet" data-kind={card.kind} data-close={close.includes(`baustein-${card.id}`) || undefined}>
      {at === 0 && <Folder section={section} first={begins(index)} />}
      <BlockOpening {...{ book, part, card, block: blocks.get(card.id), language }} />
      <BlockBody {...{ book, part, card, block: blocks.get(card.id)!, language }} paper />
    </section>))}
    <section className="paper-about"><h2>{copy.about}</h2><AboutBook book={book} language={language} /><p>{part.digest.slice(0, 19)}</p></section>
  </div></article>
}
