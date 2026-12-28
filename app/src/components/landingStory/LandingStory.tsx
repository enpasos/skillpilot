import { useRef, type PointerEvent, type Ref } from 'react'
import { ArrowRight, Map as MapIcon, MessageCircle, Pause, Pencil, Play, Route, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { LabelLanguage } from '../../utils/filterLabels'
import type { PublicLandingCopy } from '../../utils/publicLandingCopy'
import { PUBLIC_LEARNING_MAP_PATH, storyPathAddress } from '../../utils/publicLearningMap'
import { FILM_COPY } from '../coachFilm/filmScript'
import { STORY_SCENES, type StoryScene } from './storyWorld'
import type { LandingStoryState } from './useLandingStory'
import './landingStory.css'

interface LandingStoryProps { story: LandingStoryState; copy: PublicLandingCopy['learning']['story']; language: LabelLanguage }

const ICONS: Readonly<Record<StoryScene, typeof MapIcon>> = { map: MapIcon, path: Route, paper: Pencil, coach: MessageCircle, done: Sparkles }

/** The flight over the learning map. It only shows what the text beside it says, so it is hidden from screen readers. */
export function LandingStoryStage({ story, stage, copy, language, imageCaption, onWatchFilm }: LandingStoryProps & { stage: Ref<HTMLCanvasElement>; imageCaption: string; onWatchFilm?: () => void }) {
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null)
  const scene = STORY_SCENES[story.scene], action = copy.scenes[story.scene].action
  const target = scene === 'map' || scene === 'done' ? PUBLIC_LEARNING_MAP_PATH : scene === 'path' ? storyPathAddress(language) : null
  const lift = (event: PointerEvent<HTMLDivElement>) => {
    const start = gesture.current
    gesture.current = null
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x, dy = event.clientY - start.y
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.3) story.show(story.scene + (dx < 0 ? 1 : -1))
  }
  return <div className="story" data-scene={scene} data-playing={story.playing} data-testid="public-landing-story"
    onPointerDown={event => {
      if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return
      gesture.current = event.isPrimary ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null
    }} onPointerUp={lift} onPointerCancel={() => { gesture.current = null }}>
    <canvas className="story-stage" ref={stage} aria-hidden="true" />
    <div className="story-corner">
      {action && target && <Link key={scene} to={target} className="story-action" data-testid="public-landing-story-action">
        <span>{action}</span><ArrowRight size={16} aria-hidden="true" />
      </Link>}
      {scene === 'coach' && onWatchFilm && <button type="button" className="story-action" data-testid="public-landing-story-film" onClick={onWatchFilm}>
        <Play size={15} aria-hidden="true" /><span>{FILM_COPY[language].open}</span>
      </button>}
      <span className="public-landing-image-caption">{imageCaption}</span>
    </div>
  </div>
}

/** The five stations of the story. The line between them fills while it runs. */
export function LandingStoryTrack({ story, track, copy }: Omit<LandingStoryProps, 'language'> & { track: Ref<HTMLDivElement> }) {
  const Toggle = story.playing ? Pause : Play
  return <div className="story-controls" data-testid="public-landing-scene-controls" data-playing={story.playing}>
    <div role="group" aria-label={copy.label} className="story-track" ref={track} onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const next = (story.scene + (event.key === 'ArrowLeft' ? -1 : 1) + STORY_SCENES.length) % STORY_SCENES.length
      story.show(next)
      event.currentTarget.querySelectorAll('button')[next]?.focus()
    }}>
      {STORY_SCENES.map((scene, index) => {
        const Icon = ICONS[scene]
        return <button key={scene} type="button" data-testid={`public-landing-story-${scene}`} aria-pressed={index === story.scene} data-passed={index < story.scene || undefined} onClick={() => story.show(index)}>
          <span className="story-station"><Icon size={16} aria-hidden="true" /></span><span>{copy.scenes[index].name}</span>
        </button>
      })}
    </div>
    <button type="button" className="story-toggle" data-testid="public-landing-story-toggle" aria-label={story.playing ? copy.pause : copy.play} title={story.playing ? copy.pause : copy.play} onClick={story.toggle}>
      <Toggle size={15} aria-hidden="true" />
    </button>
  </div>
}
