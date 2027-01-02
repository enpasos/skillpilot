import { Download } from 'lucide-react'
import { Link } from 'react-router-dom'
import { rememberPlace } from '../../hooks/useReturnToPlace'
import { bookAddress, extentOf, hasLand, shortId, type BlockCard, type BookContents, type Land, type Language, type PartCard } from '../../utils/goalBook'
import { InlineMathText } from '../InlineMathText'
import { bookCopy, landName } from './bookCopy'

function BlockBox({ block, book, land, language, marked }: { block: BlockCard; book: BookContents; land?: Land; language: Language; marked: boolean }) {
  const copy = bookCopy[language], id = `baustein-${shortId(block.id)}`, absent = block.kind !== 'opening' && block.goals > 0 && !hasLand(block.lands, land)
  const text = block.question ?? (block.kind === 'opening' ? copy.opens : block.paper ? copy.paper(block.paper.minutes, block.paper.choose, block.tasks) : block.goals ? copy.goals(block.goals) : copy.tasks(block.tasks))
  return <li id={id} data-line={block.kind === 'opening' && !block.picture || undefined} data-absent={absent || undefined}>
    <Link className="book-block" to={bookAddress({ book: book.bookId, block: block.id, land })} onClick={() => rememberPlace(id)}>
      {block.picture && <img src={block.picture} alt="" width={400} height={225} loading="lazy" decoding="async" />}
      <span className="book-block-copy">
        <strong>{block.number && <small>{block.number} </small>}<InlineMathText text={block.title} /></strong>
        {text && <span><InlineMathText text={text} /></span>}
        {(marked && block.level || absent) && <span className="book-marks">
          {marked && block.level && <b data-level={block.level}>{copy.levels[block.level]}</b>}
          {absent && <b>{copy.notHere(landName(land!, language))}</b>}
        </span>}
      </span>
    </Link>
  </li>
}

/** A grade, a half-year or a part of a course: its folders with their big question, and every building block as a box. */
export function BookPart({ book, part, land, language }: { book: BookContents; part: PartCard; land?: Land; language: Language }) {
  const copy = bookCopy[language], blocks = part.sections.flatMap(section => section.blocks), extensions = part.id === 'X'
  const extent = extentOf(blocks), inLand = land && extentOf(blocks.filter(block => hasLand(block.lands, land)))
  return <>
    <header className="book-part-head">
      <div>
        <h2 className="tr-title"><InlineMathText text={part.title} /></h2>
        {part.question && <div className="book-question"><InlineMathText text={part.question} /></div>}
        {extent.blocks > 0 && <p>{copy.blocks(extent.blocks)} · {copy.goals(extent.goals)}</p>}
        {extensions && <p>{copy.extensions} {!land && copy.chooseLand}</p>}
        {inLand && extent.blocks > 0 && <p>{copy.inLand(landName(land!, language), inLand.blocks, extent.blocks)}</p>}
        {part.id === 'Q4' && <p>{copy.abitur}</p>}
      </div>
      {part.pdf && <a className="ls-pill" href={part.pdf.url} download><Download size={17} aria-hidden="true" />
        <span>{copy.pdf(part.title)}<small>{copy.pages(part.pdf.pages, part.pdf.bytes)}</small></span></a>}
    </header>
    {part.sections.map((section, index) => {
      // A folder goes on after the folders inside it. Its question stands at its beginning only.
      const goesOn = part.sections.slice(0, index).some(({ id }) => id === section.id)
      return <section key={section.blocks[0].id} className="book-folder" aria-label={section.title}>
        {section.title && <header>
          {section.path && <p>{section.path.join(' › ')}</p>}
          <h3><InlineMathText text={section.title} />{goesOn && <small> {copy.goesOn}</small>}</h3>
          {section.question && !goesOn && <p className="book-question"><InlineMathText text={section.question} /></p>}
        </header>}
        <ul className="book-blocks">{section.blocks.map(block => <BlockBox key={block.id} block={block} book={book} land={land} language={language} marked={!extensions} />)}</ul>
      </section>
    })}
  </>
}
