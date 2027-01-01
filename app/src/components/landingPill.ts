/** The quiet links of the start page. The colour of its card shows only when a link is pointed at. */
const pill =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border-color bg-input-bg px-3.5 py-1.5 text-[13px] font-medium text-text-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900'

export const landingPill = {
  learning: `${pill} hover:border-amber-300/80 hover:bg-amber-50/70 hover:text-amber-900 focus-visible:ring-amber-600 dark:hover:border-amber-600/70 dark:hover:bg-amber-950/25 dark:hover:text-amber-200 dark:focus-visible:ring-amber-400`,
  teaching: `${pill} hover:border-violet-300/80 hover:bg-violet-50/70 hover:text-violet-800 focus-visible:ring-violet-600 dark:hover:border-violet-600/70 dark:hover:bg-violet-950/25 dark:hover:text-violet-200 dark:focus-visible:ring-violet-400`,
  overview: `${pill} hover:border-emerald-300/80 hover:bg-emerald-50/70 hover:text-emerald-900 focus-visible:ring-emerald-600 dark:hover:border-emerald-600/70 dark:hover:bg-emerald-950/25 dark:hover:text-emerald-200 dark:focus-visible:ring-emerald-400`,
} as const
