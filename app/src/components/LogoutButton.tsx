import React from 'react'
import { LogOut } from 'lucide-react'

import { useLanguage } from '../contexts/LanguageContext'

interface LogoutButtonProps {
  onLogout: () => void
  className?: string
  /** `icon` keeps a narrow header small; the label stays the accessible name. */
  size?: 'compact' | 'pill' | 'icon'
}

/** Signing out is a button of its own; the way home is the back link "← Startseite". */
export const LogoutButton: React.FC<LogoutButtonProps> = ({
  onLogout,
  className = 'text-text-secondary hover:text-rose-500 dark:hover:text-rose-400',
  size = 'compact',
}) => {
  const { language } = useLanguage()
  const label = language === 'en' ? 'Sign out' : 'Abmelden'
  const sizeClasses = size === 'pill'
    ? 'gap-2 rounded-lg px-4 py-2'
    : size === 'icon' ? 'min-w-11 rounded-full' : 'gap-1.5 rounded-lg px-2.5 py-1.5 text-xs'

  return (
    <button
      type="button"
      onClick={onLogout}
      title={size === 'icon' ? label : undefined}
      aria-label={size === 'icon' ? label : undefined}
      className={`inline-flex min-h-11 shrink-0 items-center justify-center font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50 ${sizeClasses} ${className}`}
    >
      <LogOut size={16} strokeWidth={2} aria-hidden="true" />
      {size !== 'icon' && <span>{label}</span>}
    </button>
  )
}
