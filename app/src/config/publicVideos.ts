import type { LabelLanguage } from '../utils/filterLabels'
import { getSkillPilotOverviewCopy } from '../utils/skillPilotOverviewCopy'

export const publicVideoRoutes = ['/presentation', '/learning-map', '/coaching'] as const
export type VideoRoute = typeof publicVideoRoutes[number]

export function localizedVideoPaths(routes: readonly VideoRoute[] = publicVideoRoutes) {
  const paths = new Map<string, VideoRoute>()
  for (const route of routes) {
    for (const path of [route, `${route}/de`, `${route}/en`]) paths.set(path, route)
  }
  return paths
}

export interface PublicVideo {
  title: string
  description: string
  url: string
  back: string
  open: string
  chapter?: { label: string; time: number }
  poster?: string
  tracks?: { src: string; srcLang: LabelLanguage; label: string }[]
}

const playerCopy = {
  de: { back: 'Zur Startseite', open: 'Video in neuem Tab öffnen' },
  en: { back: 'Back to the home page', open: 'Open video in a new tab' },
}

const learningMapCopy = {
  de: {
    title: 'Die Physik-Lernkarte',
    description: 'Folge dem Weg durch den hessischen G9-Leistungskurs von der Oberstufe bis zum freien Fall schwerer Kugeln.',
  },
  en: {
    title: 'The physics learning map',
    description: 'Follow an advanced physics course in Hesse from upper secondary school to the free fall of heavy balls. The tour uses the German map with English narration.',
  },
}

const coachingCopy = {
  de: {
    title: 'Lineare Algebra mit dem Lerncoach',
    description: 'Schau zu, wie ein Lernender mit seinem Coach ein Gleichungssystem löst und seine handschriftliche Prüfungslösung abgibt. Auf der Lernkarte siehst du seinen Fortschritt.',
    chapter: { label: 'Zum Lerngespräch', time: 98.383 },
  },
  en: {
    title: 'Learning linear algebra with a coach',
    description: 'Watch a learner work through a system of equations with their coach and hand in a handwritten solution to the assessment. See their progress on the learning map.',
    chapter: { label: 'Jump to the coaching conversation', time: 90.467 },
  },
}

export function getPublicVideo(route: VideoRoute, language: LabelLanguage): PublicVideo {
  if (route === '/presentation') {
    const { title, description } = getSkillPilotOverviewCopy(language).formats.video
    return {
      ...playerCopy[language],
      title,
      description,
      url: `/whitepaper/SkillPilot_Whitepaper_${language}.mp4`,
    }
  }

  const coaching = route === '/coaching' ? coachingCopy[language] : undefined
  const directory = coaching ? 'coaching/linear-algebra' : 'learning-map/physics-he-g9-lk'
  const asset = `/media/${directory}/${language}`
  return {
    ...playerCopy[language],
    ...(coaching ?? learningMapCopy[language]),
    chapter: coaching?.chapter,
    url: `${asset}.mp4`,
    poster: `${asset}.webp`,
    tracks: [{ src: `${asset}.vtt`, srcLang: language, label: language === 'de' ? 'Deutsch' : 'English' }],
  }
}
