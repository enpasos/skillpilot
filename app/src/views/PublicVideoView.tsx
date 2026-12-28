import { lazy, Suspense, useEffect } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PublicFilmPlayer } from '../components/PublicFilmPlayer'
import { getPublicVideo, type VideoRoute } from '../config/publicVideos'
import { useLanguage } from '../contexts/LanguageContext'

const CoachFilmPage = lazy(() => import('../components/coachFilm/CoachFilmPage'))

export function PublicVideoView({ route }: { route: VideoRoute }) {
  const { language, setLanguage } = useLanguage()
  const { lang } = useParams()
  const activeLanguage = lang === 'de' || lang === 'en' ? lang : language
  const video = getPublicVideo(route, activeLanguage)

  useEffect(() => {
    setLanguage(activeLanguage)
    window.scrollTo(0, 0)
  }, [activeLanguage, setLanguage])

  if (lang !== activeLanguage) return <Navigate to={`${route}/${activeLanguage}`} replace />

  if (!video.file) {
    return <Suspense fallback={null}><CoachFilmPage key={activeLanguage} route={route} language={activeLanguage} title={video.title} description={video.description} /></Suspense>
  }
  return <PublicFilmPlayer key={video.file.url} route={route} language={activeLanguage} title={video.title} file={video.file} />
}
