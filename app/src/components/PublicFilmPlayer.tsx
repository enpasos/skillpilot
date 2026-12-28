import { useCallback, useEffect, useRef, useState } from 'react'
import { Languages, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { VideoFile, VideoRoute } from '../config/publicVideos'
import { BackLink } from './BackLink'
import type { LabelLanguage } from '../utils/filterLabels'
import './PublicFilmPlayer.css'

interface PublicFilmPlayerProps {
  title: string
  file: VideoFile
  route: VideoRoute
  language: LabelLanguage
}

export function PublicFilmPlayer({ title, file, route, language }: PublicFilmPlayerProps) {
  const film = useRef<HTMLVideoElement>(null)
  const [requiresPlay, setRequiresPlay] = useState(false)
  const [navigationVisible, setNavigationVisible] = useState(true)
  const navigationTimer = useRef<number | undefined>(undefined)
  const showNavigation = useCallback(() => {
    window.clearTimeout(navigationTimer.current)
    setNavigationVisible(true)
    const element = film.current
    if (element && !element.paused && !element.ended) {
      navigationTimer.current = window.setTimeout(() => setNavigationVisible(false), 2500)
    }
  }, [])

  useEffect(() => {
    window.addEventListener('keydown', showNavigation)
    window.addEventListener('resize', showNavigation)
    return () => {
      window.removeEventListener('keydown', showNavigation)
      window.removeEventListener('resize', showNavigation)
      window.clearTimeout(navigationTimer.current)
    }
  }, [showNavigation])
  const english = language === 'en'
  const otherLanguage = english ? 'de' : 'en'
  const playLabel = english ? 'Play video' : 'Film abspielen'

  useEffect(() => {
    const element = film.current
    if (!element) return
    let cancelled = false
    void element.play().catch((error: DOMException) => {
      if (!cancelled && error.name === 'NotAllowedError') setRequiresPlay(true)
    })
    return () => { cancelled = true }
  }, [])

  const play = () => {
    const element = film.current
    if (!element) return
    void element.play().catch((error: DOMException) => {
      if (error.name === 'NotAllowedError') setRequiresPlay(true)
    })
  }

  return (
    <main className="film-player" aria-labelledby="film-title"
      onPointerMove={showNavigation} onPointerDownCapture={showNavigation} onFocusCapture={showNavigation}>
      <h1 id="film-title" className="sr-only">{title}</h1>
      <nav className="film-player-bar" data-visible={navigationVisible} aria-label={english ? 'Film navigation' : 'Filmnavigation'}>
        <BackLink className="film-player-back" />
        <Link to={`${route}/${otherLanguage}`} lang={otherLanguage} hrefLang={otherLanguage}>
          <Languages size={17} aria-hidden="true" />{english ? 'Deutsch' : 'English'}
        </Link>
      </nav>
      <section className="film-player-screen" aria-label={title}>
        <video ref={film} aria-label={title} src={file.url} poster={file.poster}
          controls playsInline preload="metadata" onPlay={() => setRequiresPlay(false)}
          onPlaying={showNavigation} onPause={showNavigation} onEnded={showNavigation}>
          {file.tracks?.map(track => (
            <track key={track.src} src={track.src} srcLang={track.srcLang} label={track.label} kind="subtitles" />
          ))}
          <a href={file.url}>{file.open}</a>
        </video>
        {requiresPlay && (
          <button type="button" className="film-player-play" onClick={play}>
            <Play size={22} fill="currentColor" aria-hidden="true" />
            {playLabel}
          </button>
        )}
      </section>
    </main>
  )
}
