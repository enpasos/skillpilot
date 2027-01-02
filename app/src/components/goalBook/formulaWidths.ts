/** The widest formula that one of two columns holds on paper, in letters of its text (book.css, `@media print`). */
const PAPER_COLUMN = 25.5

/**
 * Tells the style sheet how wide every formula is that stands alone, in letters of its text. book.css then sets one smaller
 * that is a little too wide, and on paper a wide one reaches over both columns. The width does not depend on the window.
 */
export function measureFormulas(page: ParentNode) {
  const formulas = [...page.querySelectorAll<HTMLElement>('.book-text .katex-display')]
  const widths = formulas.map(formula => [...formula.querySelectorAll('.base')].reduce((sum, base) => sum + base.getBoundingClientRect().width, 0) / parseFloat(getComputedStyle(formula).fontSize))
  formulas.forEach((formula, index) => {
    formula.style.setProperty('--letters', widths[index].toFixed(2))
    formula.toggleAttribute('data-wide', widths[index] > PAPER_COLUMN)
  })
}
