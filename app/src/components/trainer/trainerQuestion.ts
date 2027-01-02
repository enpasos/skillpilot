import type { ReactNode } from 'react'

/** A question before something that cannot simply be taken back. */
export interface TrainerQuestion { title: string; text: ReactNode; confirm: string; isRemoval?: boolean; onConfirm: () => void }
