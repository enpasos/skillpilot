import { useCallback, useEffect, useRef, useState } from 'react'
import type { LabelLanguage } from '../../utils/filterLabels'
import type { PublicLandingCopy } from '../../utils/publicLandingCopy'
import { createStoryFlight, type StoryFlight } from './storyFlight'
import { STORY_SCENES } from './storyWorld'

export interface LandingStoryState {
  scene: number
  playing: boolean
  /** Shows a scene. A running story goes on from there, a paused one stays. */
  show: (scene: number) => void
  toggle: () => void
  /** Stands still while something else covers it, and goes on afterwards. */
  rest: (resting: boolean) => void
}

/** The story runs by itself, except for visitors who asked their device for less motion. */
export function useLandingStory(language: LabelLanguage, { nextStep, bubble }: PublicLandingCopy['learning']['story']) {
  const [scene, setScene] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [canvas, stage] = useState<HTMLCanvasElement | null>(null), trackElement = useRef<HTMLDivElement | null>(null)
  const track = useCallback((element: HTMLDivElement | null) => { trackElement.current = element }, [])
  const flight = useRef<StoryFlight | null>(null), current = useRef({ scene, playing })
  useEffect(() => { current.current = { scene, playing } }, [scene, playing])

  useEffect(() => {
    if (!canvas) return
    const created = createStoryFlight(canvas, { language, nextStep, bubble, onScene: setScene, track: () => trackElement.current })
    flight.current = created
    created.show(current.current.scene, current.current.playing)
    return () => { flight.current = null; created.destroy() }
  }, [canvas, language, nextStep, bubble])

  const show = useCallback((next: number) => {
    const target = (next + STORY_SCENES.length) % STORY_SCENES.length
    setScene(target)
    flight.current?.show(target, playing)
  }, [playing])
  const toggle = useCallback(() => {
    if (playing) flight.current?.pause()
    else flight.current?.play()
    setPlaying(!playing)
  }, [playing])
  const rest = useCallback((resting: boolean) => {
    if (resting) flight.current?.pause()
    else if (playing) flight.current?.play()
  }, [playing])
  const story: LandingStoryState = { scene, playing, show, toggle, rest }
  return { story, stage, track }
}
