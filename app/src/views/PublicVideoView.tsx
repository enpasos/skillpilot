import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PublicFilmPlayer } from '../components/PublicFilmPlayer'
import { getPublicVideo, type VideoRoute } from '../config/publicVideos'
import { useLanguage } from '../contexts/LanguageContext'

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

  return <PublicFilmPlayer key={video.url} route={route} language={activeLanguage} video={video} />
}
