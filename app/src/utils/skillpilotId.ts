/** An ID as it is typed or pasted. Whoever copies it from paper may leave out the hyphens, and a word processor makes other dashes of them. */
export const sanitizeSkillpilotId = (value: string | null | undefined): string => {
  if (!value) return ''
  return value.replace(/[\s\u200B-\u200D\u2060\uFEFF]+/gu, '').replace(/[\u2010-\u2015\u2212]/gu, '-')
    .replace(/^([\da-f]{8})([\da-f]{4})([\da-f]{4})([\da-f]{4})([\da-f]{12})$/iu, '$1-$2-$3-$4-$5')
}

/** Where the ID in the field comes from. */
export type SkillpilotIdSource = 'existing' | 'generated' | 'file' | null

/** Short form of a SkillPilot ID. The full ID stays in its input; the short one only needs to be recognizable. */
export const formatSkillpilotIdSummary = (skillpilotId: string) => {
  const id = skillpilotId.trim()
  return id.length <= 14 ? id : `${id.slice(0, 8)}…${id.slice(-4)}`
}
