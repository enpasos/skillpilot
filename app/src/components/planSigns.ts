import { BookOpen, CircleDot, Coffee, Flag, type LucideIcon } from 'lucide-react'
import type { PlanKind } from '../utils/coursePlanRows'

/** The sign of each kind of section, the same in the plan and in its form. The dot is that of the learning focus in the tree. */
export const PLAN_SIGNS: Readonly<Record<PlanKind, LucideIcon>> = { learning: BookOpen, focus: CircleDot, buffer: Coffee, date: Flag }
