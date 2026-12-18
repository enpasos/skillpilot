import { MessageSquareText } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { backOriginState } from '../utils/backNavigation'

export const LearnerFeedbackLink = () => {
  const { language } = useLanguage()
  const location = useLocation()
  if (import.meta.env?.MODE === 'package-consumer') return null
  // Same tab; the feedback page leads back to this exact Cockpit address.
  return <Link to="/lernziel-feedback" state={backOriginState('cockpit', location)}
    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-color px-4 py-2 text-sm font-semibold text-text-secondary hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:hover:text-violet-300">
    <MessageSquareText size={16} aria-hidden="true" />
    {language === 'en' ? 'Give feedback' : 'Feedback geben'}
  </Link>
}
