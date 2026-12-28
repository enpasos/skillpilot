// Plain text of labels and titles that carry TeX: the PDF outline of a goal book and accessible names.

const TEX_WORDS: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', theta: 'θ', lambda: 'λ',
  mu: 'μ', nu: 'ν', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'φ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  times: '×', cdot: '·', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', to: '→', infty: '∞',
  pm: '±', ldots: '…', dots: '…', cdots: '…', det: 'det', dim: 'dim', rank: 'rank', quad: ' ', qquad: ' ',
}

/**
 * A readable plain form of a label with TeX between `$`, for PDF outlines and accessible names.
 * Strict (the default) refuses a command it has no plain form for; lenient keeps its name.
 */
export const goalBookPlainText = (value: string, { strict = true }: { strict?: boolean } = {}): string => value.replace(/\$\$?([^$]+)\$\$?/gu, (_match, tex: string) => {
  let text = tex
  for (let pass = 0; pass < 8; pass += 1) {
    const before = text
    text = text
      .replace(/\\(?:mathbf|mathrm|mathit|mathsf|text|textbf|operatorname|boldsymbol)\{([^{}]*)\}/gu, '$1')
      .replace(/\\(?:mathbf|mathrm|mathit|mathsf|boldsymbol)\s+([A-Za-z0-9])/gu, '$1')
      .replace(/\\bar(?:\s+([A-Za-z])|\{([A-Za-z])\})/gu, (_m, bare?: string, braced?: string) => `${bare ?? braced}\u0304`)
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/gu, '($1)/($2)')
      .replace(/\\sqrt\{([^{}]*)\}/gu, '√($1)')
      .replace(/([_^])\{([^{}]*)\}/gu, (_m, mark: string, inner: string) => (
        `${mark}${inner.trim().length === 1 ? inner.trim() : `(${inner.trim()})`}`))
    if (text === before) break
  }
  text = text
    .replace(/\\([A-Za-z]+)/gu, (_m, word: string) => {
      const replacement = TEX_WORDS[word]
      if (replacement === undefined) {
        if (strict) throw new Error(`No plain form for TeX command \\${word} in "${value}"`)
        return word
      }
      return /^[a-z]+$/u.test(replacement) ? ` ${replacement} ` : replacement
    })
    .replace(/\\[,;:! ]/gu, ' ')
  if (/[\\{}]/u.test(text)) {
    if (strict) throw new Error(`No plain form for TeX "${tex}" in "${value}"`)
    text = text.replace(/[\\{}]/gu, '')
  }
  return text.replace(/\s+/gu, ' ').replace(/\(\s+/gu, '(').replace(/\s+\)/gu, ')').trim()
}).replace(/\s+/gu, ' ').trim()
