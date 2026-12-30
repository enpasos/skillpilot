/** The name of a subject as a learner reads it: "Politik und Wirtschaft" for "Politik und Wirtschaft (Gymnasium, DE)". */
export const subjectDisplayName = (title: string) => title
  .replace(/^(?:Kanonische|Canonical)\s+/iu, '')
  .replace(/\s+Pilot\b/giu, '')
  .replace(/\s*\(Gymnasium,\s*DE\)\s*$/iu, '')
  .trim() || title
