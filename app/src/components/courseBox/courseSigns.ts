import { Atom, Axis3d, Backpack, BookOpen, Coins, Dna, FlaskConical, GraduationCap, Landmark, MountainSnow, Pi, Sun, type LucideIcon } from 'lucide-react'
import type { CourseLevel, CourseLook } from '../../utils/publicLearningMap'

/**
 * Sign and name tell the subject, and a level has one sign in every subject. The colour only helps: nobody tells more than
 * about eight colours apart. Mathematics, computer science and each natural science have their own, all other subjects share
 * one per field (AGENTS.md, „Public map“).
 */
export const COURSE_SIGNS: Readonly<Record<CourseLook, LucideIcon>> = {
  biology: Dna, chemistry: FlaskConical, economics: Coins, mathematics: Pi, physics: Atom, politics: Landmark, 'linear-algebra': Axis3d, radiation: Sun }
export const LEVEL_SIGNS: Readonly<Record<CourseLevel, LucideIcon>> = { seki: Backpack, gk: BookOpen, lk: MountainSnow, university: GraduationCap }
