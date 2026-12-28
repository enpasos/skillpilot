import { Atom, Axis3d, Backpack, BookOpen, Dna, FlaskConical, GraduationCap, MountainSnow, Pi, type LucideIcon } from 'lucide-react'
import type { CourseLevel, CourseLook } from '../../utils/publicLearningMap'

/**
 * Sign and name tell the subject, and a level has one sign in every subject. The colour only helps: nobody tells more than
 * about eight colours apart. Mathematics and each natural science have their own, further subjects share one within their field.
 */
export const COURSE_SIGNS: Readonly<Record<CourseLook, LucideIcon>> = {
  biology: Dna, chemistry: FlaskConical, mathematics: Pi, physics: Atom, 'linear-algebra': Axis3d }
export const LEVEL_SIGNS: Readonly<Record<CourseLevel, LucideIcon>> = { seki: Backpack, gk: BookOpen, lk: MountainSnow, university: GraduationCap }
