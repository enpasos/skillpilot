import { Link } from 'react-router-dom'
import { bookAddress, shelfUrl, type Language, type ShelfBook } from '../../utils/goalBook'
import { GOAL_BOOKS, goalBookDefinitionByLandscapeId, type GoalBookDefinition } from '../../utils/goalBookPublicationRegistry'
import { courseLook, courseName, schoolSubjectTitle } from '../../utils/publicLearningMap'
import { CourseArt } from '../courseBox/CourseArt'
import { COURSE_SIGNS } from '../courseBox/courseSigns'
import { breakableName } from '../courseBox/subjectSigns'
import { bookCopy } from './bookCopy'
import { useBookFile } from './useBookFile'

/** One book for every course, whatever the number of its editions. */
const COURSES = GOAL_BOOKS.filter(book => goalBookDefinitionByLandscapeId(book.landscapeId) === book)

function Cover({ bookId, landscapeId, subtitle, book, language }: Pick<GoalBookDefinition, 'bookId' | 'landscapeId' | 'subtitle'> & { book?: ShelfBook; language: Language }) {
  const copy = bookCopy[language], look = courseLook(landscapeId)!, Sign = COURSE_SIGNS[look]
  return <li data-look={look}>
    <Link to={bookAddress({ book: bookId })} className="lum-course book-cover">
      <CourseArt look={look} />
      <span className="lum-course-sign"><Sign size={30} strokeWidth={1.8} aria-hidden="true" /></span>
      <strong>{breakableName(courseName(landscapeId, language)!)}</strong>
      {!subtitle && <small>{book?.from && copy.extent(book.from[language])}</small>}
    </Link>
    <p>{book && copy.inBlocks(book.goals, book.blocks)}</p>
    {subtitle && <p>{subtitle[language]}</p>}
  </li>
}

/** All books side by side: the school subjects and the university courses, which are not only for German readers. */
export function BookShelf({ language }: { language: Language }) {
  const copy = bookCopy[language], { value: books } = useBookFile<ShelfBook[]>(shelfUrl)
  const rows = [{ title: copy.school, school: true }, { title: copy.university, school: false }]
  return <main className="book-shelf">
    <header>
      <p className="public-landing-eyebrow">{copy.eyebrow}</p>
      <h1 className="tr-title">{copy.shelf}</h1>
      <p>{copy.shelfText}</p>
    </header>
    {(language === 'en' ? rows.reverse() : rows).map(({ title, school }) => <section key={title} aria-label={title}>
      <h2>{title}</h2>
      <ul>{COURSES.filter(({ landscapeId }) => Boolean(schoolSubjectTitle(landscapeId, language)) === school).map(course =>
        <Cover key={course.bookId} {...course} book={books?.find(({ bookId }) => bookId === course.bookId)} language={language} />)}</ul>
    </section>)}
  </main>
}
