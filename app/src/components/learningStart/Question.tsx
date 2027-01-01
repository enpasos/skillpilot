import { useEffect, useId, useRef } from 'react'

/** One screen of the way into learning. Its heading gets the focus, so that a screen reader begins there. */
export function Question({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  const headingId = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [title])
  return <section className="ls-question" aria-labelledby={headingId}>
    <header>
      <h2 ref={heading} id={headingId} tabIndex={-1}>{title}</h2>
      {text && <p>{text}</p>}
    </header>
    {children}
  </section>
}
