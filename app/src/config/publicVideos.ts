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

export interface VideoFile {
  url: string
  open: string
  poster?: string
  tracks?: { src: string; srcLang: LabelLanguage; label: string }[]
}
export interface PublicVideo {
  title: string
  description: string
  /** `null` when the page draws its film itself. */
  file: VideoFile | null
}

const playerCopy = {
  de: { open: 'Video in neuem Tab öffnen' },
  en: { open: 'Open video in a new tab' },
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
    title: 'Ach so! Eine Lernszene mit dem Coach',
    description: 'Mia sucht eine Nullstelle und macht einen Fehler, den fast alle einmal machen. Ihr Coach verrät die Lösung nicht, und genau das hilft ihr.',
  },
  en: {
    title: 'Oh, I see! A learning scene with the coach',
    description: 'Mia is looking for a zero and makes a mistake that almost everyone makes once. Her coach does not give the answer away, and that is just what helps her.',
  },
}

export function getPublicVideo(route: VideoRoute, language: LabelLanguage): PublicVideo {
  if (route === '/coaching') return { ...coachingCopy[language], file: null }
  if (route === '/presentation') {
    const { title, description } = getSkillPilotOverviewCopy(language).formats.video
    return { title, description, file: { ...playerCopy[language], url: `/whitepaper/SkillPilot_Whitepaper_${language}.mp4` } }
  }
  const asset = `/media/learning-map/physics-he-g9-lk/${language}`
  return {
    ...learningMapCopy[language],
    file: {
      ...playerCopy[language],
      url: `${asset}.mp4`,
      poster: `${asset}.webp`,
      tracks: [{ src: `${asset}.vtt`, srcLang: language, label: language === 'de' ? 'Deutsch' : 'English' }],
    },
  }
}
