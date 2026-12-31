import type { LucideIcon } from 'lucide-react'

/** The sign of a subject: a picture or, for a foreign language, two letters. */
export const SubjectSign = ({ sign: Sign, size }: { sign: LucideIcon | string; size: number }) => typeof Sign === 'string'
  ? <span aria-hidden="true" style={{ fontSize: size * .72, fontWeight: 700, lineHeight: 1 }}>{Sign}</span>
  : <Sign size={size} strokeWidth={1.8} aria-hidden="true" />
