import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Languages, MessagesSquare, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { PublicVideo, VideoRoute } from '../config/publicVideos'
import type { LabelLanguage } from '../utils/filterLabels'
import './PublicFilmPlayer.css'

interface PublicFilmPlayerProps {
  video: PublicVideo
  route: VideoRoute
  language: LabelLanguage
}

export function PublicFilmPlayer({ video, route, language }: PublicFilmPlayerProps) {
  const { chapter } = video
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

  const play = (from?: number) => {
    const element = film.current
    if (!element) return
    if (from !== undefined) element.currentTime = from
    void element.play().catch((error: DOMException) => {
      if (error.name === 'NotAllowedError') setRequiresPlay(true)
    })
  }

  return (
    <main className="film-player" aria-labelledby="film-title"
      onPointerMove={showNavigation} onPointerDownCapture={showNavigation} onFocusCapture={showNavigation}>
      <h1 id="film-title" className="sr-only">{video.title}</h1>
      <section className="film-player-screen" aria-label={video.title}>
        <video ref={film} aria-label={video.title} src={video.url} poster={video.poster}
          controls playsInline preload="metadata" onPlay={() => setRequiresPlay(false)}
          onPlaying={showNavigation} onPause={showNavigation} onEnded={showNavigation}>
          {video.tracks?.map(track => (
            <track key={track.src} src={track.src} srcLang={track.srcLang} label={track.label} kind="subtitles" />
          ))}
          <a href={video.url}>{video.open}</a>
        </video>
        {requiresPlay && (
          <button type="button" className="film-player-play" onClick={() => play()}>
            <Play size={22} fill="currentColor" aria-hidden="true" />
            {playLabel}
          </button>
        )}
      </section>
      <nav className="film-player-bar" data-visible={navigationVisible} aria-label={english ? 'Film navigation' : 'Filmnavigation'}>
        <Link to="/" aria-label={video.back}>
          <ArrowLeft size={17} aria-hidden="true" />
          <span className="hidden sm:inline">{video.back}</span>
          <span className="sm:hidden">{english ? 'Home' : 'Startseite'}</span>
        </Link>
        {chapter && (
          <button type="button" aria-label={chapter.label} onClick={() => play(chapter.time)}>
            <MessagesSquare size={17} aria-hidden="true" />
            <span className="hidden sm:inline">{chapter.label}</span>
            <span className="sm:hidden">{english ? 'Coach chat' : 'Lerngespräch'}</span>
          </button>
        )}
        <Link to={`${route}/${otherLanguage}`} lang={otherLanguage} hrefLang={otherLanguage}>
          <Languages size={17} aria-hidden="true" />{english ? 'Deutsch' : 'English'}
        </Link>
      </nav>
    </main>
  )
}
