import type { CourseLook } from '../../utils/publicLearningMap'

type Titles = Readonly<{ de: string; en: string }>
export type StoryPoint = Readonly<{ x: number; y: number }>
export type StoryLook = Exclude<CourseLook, 'economics' | 'politics' | 'linear-algebra' | 'radiation'>
export type StoryCard = StoryPoint & Readonly<{ picture: string; look: StoryLook; title: Titles }>

/** One unit of the map is one card with the gap beside it. */
export const STEP_X = 400, STEP_Y = 350
export const CARD_WIDTH = 300, CARD_HEIGHT = 266

const card = (picture: string, look: StoryLook, x: number, y: number, de: string, en: string): StoryCard => ({ picture, look, x, y, title: { de, en } })

/**
 * Eight steps of the mathematics course, each built on the one before. The two photos show the sixth one: the phone names
 * it, and the notebook solves it. `testLandingStory.ts` compares every title, every step and every arrow with the course.
 */
export const STORY_PATH: readonly StoryCard[] = [
  card('mapping', 'mathematics', 0, .3, 'Zuordnungen analysieren', 'Analyze mappings'),
  card('proportion', 'mathematics', 1, -.1, 'Proportionale Zusammenhänge mit Quotientengleichheit prüfen', 'Test proportional relationships using constant quotients'),
  card('origin-line', 'mathematics', 2, .3, 'Proportionale Zuordnungen als Ursprungsgeraden deuten und darstellen', 'Interpret and represent proportional relationships as lines through the origin'),
  card('linear-function', 'mathematics', 3, -.1, 'Lineare Funktionen beschreiben', 'Describe linear functions'),
  card('line-equation', 'mathematics', 4, .3, 'Geradengleichungen linearer Funktionen aufstellen', 'Set up equations of linear functions'),
  card('zero', 'mathematics', 5, -.05, 'Nullstellen linearer Funktionen berechnen', 'Calculate roots of linear functions'),
  card('intersection', 'mathematics', 6, .3, 'Schnittpunkte zweier Geraden berechnen', 'Calculate intersections of two lines'),
  card('system', 'mathematics', 7, -.1, 'Lineare Gleichungssysteme lösen und deuten', 'Solve and interpret systems of linear equations'),
]
/** The step of the photos, and with it the end of the first flight. */
export const STORY_STEP = 5

export const STORY_SURROUNDINGS: readonly StoryCard[] = [
  card('hydra', 'biology', -.95, -1.3, 'Vom Einzeller zum Vielzeller', 'From unicellular to multicellular'),
  card('blood', 'biology', .05, -1.25, 'Bau des Blutes', 'Blood Components and Properties'),
  card('blood-cells', 'biology', 1.05, -1.3, 'Funktionen der Blutbestandteile', 'Functions of Blood Cells and Plasma'),
  card('brain', 'biology', 2.05, -1.25, 'Gehirnaufbau und -funktion', 'Brain structure and function'),
  card('fossil', 'biology', 3.05, -1.3, 'Evolutionsbelege bewerten', 'Evaluate evolutionary evidence'),
  card('earth', 'biology', -.45, -2.35, 'Globale Folgen lokaler Eingriffe erklären', 'Explain Global Effects of Local Interventions'),
  card('leaves', 'biology', .55, -2.4, 'Lebewesen nach vorgegebenen Kriterien ordnen', 'Order organisms using given criteria'),
  card('starling', 'biology', 1.55, -2.35, 'Heimische Tierarten an Merkmalen erkennen', 'Recognise native animal species by their features'),
  card('pond', 'biology', 2.55, -2.4, 'Biodiversität schützen', 'Protect biodiversity'),
  card('roller-coaster', 'physics', 4.25, -1.25, 'Eine Achterbahnfahrt entdecken', 'Explore a roller coaster ride'),
  card('train', 'physics', 5.25, -1.3, 'Kreisbewegung mit Zentripetalkraft anwenden', 'Apply Circular Motion with Centripetal Force'),
  card('turntable', 'physics', 6.25, -1.25, 'Scheinkräfte in nicht-inertialen Systemen', 'Fictitious Forces in Non-Inertial Systems'),
  card('kepler', 'physics', 7.25, -1.3, 'Sonnensystem und Kepler-Gesetze', 'Solar System and Kepler\'s Laws'),
  card('star', 'physics', 3.85, -2.4, 'Stabilität astronomischer Objekte beurteilen', 'Assess the stability of astronomical objects'),
  card('coil', 'physics', 4.85, -2.35, 'Energie gespeicherter Magnetfelder', 'Energy Stored in Magnetic Fields'),
  card('superconductor', 'physics', 5.85, -2.4, 'Supraleitung qualitativ verstehen', 'Qualitatively Understand Superconductivity'),
  card('flame', 'chemistry', -.35, 1.45, 'Einfache Verbrennungsvorgänge chemisch deuten', 'Interpret simple combustion processes chemically'),
  card('redox', 'chemistry', .65, 1.5, 'Redoxbegriffe sicher anwenden', 'Apply redox terms confidently'),
  card('ligands', 'chemistry', 1.65, 1.45, 'Ligandenaustausch als Gleichgewicht deuten', 'Interpret ligand exchange as an equilibrium'),
  card('solution', 'chemistry', 2.65, 1.5, 'Lösungen und Löslichkeit beschreiben', 'Describe solutions and solubility'),
  card('distillation', 'chemistry', -.85, 2.55, 'Stoffgemische mit Trennverfahren trennen', 'Separate mixtures using separation methods'),
  card('oil', 'chemistry', .15, 2.6, 'Fettverwendung kriteriengeleitet bewerten', 'Evaluate fat applications using criteria'),
  card('pi', 'mathematics', 3.8, 1.45, 'Zahl Pi als Verhältnis am Kreis erklären', 'Explain pi as a circle ratio'),
  card('circle', 'mathematics', 4.8, 1.5, 'Kreisumfänge und Bogenlängen bestimmen', 'Determine circumferences and arc lengths'),
  card('cube', 'mathematics', 5.8, 1.45, 'Volumina von Quadern und Würfeln bestimmen', 'Determine volumes of cuboids and cubes'),
  card('pyramid', 'mathematics', 6.8, 1.5, 'Die Volumenformel von Pyramiden begründen', 'Justify the volume formula for pyramids'),
  card('pythagoras', 'mathematics', 4.3, 2.55, 'Den Satz des Pythagoras geometrisch beweisen', 'Prove the Pythagorean theorem geometrically'),
  card('planes', 'mathematics', 5.3, 2.6, 'Schnittgerade zweier Ebenen bestimmen (LK)', 'Determine the intersection line of two planes (advanced course)'),
  card('symmetry', 'mathematics', 6.3, 2.55, 'Symmetrien einfacher Körper untersuchen', 'Analyze symmetries of simple solids'),
]

/** What an arrow of the map says: the second goal builds on the first one. */
export const STORY_ARROWS: readonly (readonly [string, string])[] = [
  ['blood', 'blood-cells'], ['leaves', 'starling'], ['train', 'turntable'], ['flame', 'redox'], ['redox', 'ligands'],
  ['distillation', 'oil'], ['pi', 'circle'], ['cube', 'pyramid'],
]

/** The names of the subjects lie on the ground of the map like the names of countries. */
export const STORY_REGIONS: readonly (StoryPoint & Readonly<{ look: StoryLook; width: number; height: number; label: StoryPoint; title: Titles }>)[] = [
  { look: 'biology', x: 1.05, y: -1.85, width: 5.6, height: 2.9, label: { x: 1, y: -3.2 }, title: { de: 'Biologie', en: 'Biology' } },
  { look: 'physics', x: 5.6, y: -1.85, width: 5, height: 2.9, label: { x: 5.3, y: -3.2 }, title: { de: 'Physik', en: 'Physics' } },
  { look: 'chemistry', x: .9, y: 2.05, width: 4.8, height: 2.9, label: { x: 1.2, y: 2.62 }, title: { de: 'Chemie', en: 'Chemistry' } },
  { look: 'mathematics', x: 5.2, y: 2, width: 5, height: 2.9, label: { x: 3.05, y: 2.62 }, title: { de: 'Mathematik', en: 'Mathematics' } },
]

export const STORY_SCENES = ['map', 'path', 'paper', 'coach', 'done'] as const
export type StoryScene = typeof STORY_SCENES[number]
