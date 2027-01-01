export const sanitizeSkillpilotId = (value: string | null | undefined): string => {
  if (!value) return ''
  return value.replace(/[\s\u200B-\u200D\u2060\uFEFF]+/gu, '').trim()
}

/** Where the ID in the field comes from. */
export type SkillpilotIdSource = 'existing' | 'generated' | 'file' | null

/** Short form of a SkillPilot ID. The full ID stays in its input; the short one only needs to be recognizable. */
export const formatSkillpilotIdSummary = (skillpilotId: string) => {
  const id = skillpilotId.trim()
  return id.length <= 14 ? id : `${id.slice(0, 8)}…${id.slice(-4)}`
}
