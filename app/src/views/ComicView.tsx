import React, { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Maximize2,
  Minimize2,
  Sparkles,
} from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import {
  LINEAR_ALGEBRA_LANDSCAPE_ID,
  LINEAR_ALGEBRA_U1_COMICS,
  LINEAR_ALGEBRA_U1_META,
  buildComicRoutePath,
  findLinearAlgebraComic,
  type ComicEdition,
  type ComicLanguage,
  type ComicQaStatus,
  type LinearAlgebraComicEntry,
} from '../data/linearAlgebraComics'

const resolveComicLanguage = (
  routeLang: string | undefined,
  hasExplicitComicSlug: boolean,
  contextLanguage: 'de' | 'en',
): ComicLanguage => {
  const normalized = (routeLang || '').trim().toLowerCase()
  if (normalized === 'en') return 'en'
  if (normalized === 'de') return 'de'
  // Canonical package URLs omit `/de` for German (`.../row-picture`) and append `/en` for English.
  if (hasExplicitComicSlug) return 'de'
  return contextLanguage === 'en' ? 'en' : 'de'
}

const qaBadgeCopy = (status: ComicQaStatus, lang: ComicLanguage): { label: string; className: string } => {
  if (status === 'human-approved') {
    return {
      label: lang === 'en' ? 'Reviewed & Approved (2K)' : 'Fachlich geprüft & freigegeben (2K)',
      className: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    }
  }
  if (status === 'gate-v-passed') {
    return {
      label: lang === 'en' ? 'Geometry & Math QA Passed (2K)' : 'Geometrie- & Mathe-QS bestanden (2K)',
      className: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    }
  }
  return {
    label: lang === 'en' ? 'Visual 2K Edition in QA' : '2K-Bildausgabe in QS-Prüfung',
    className: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  }
}

const overviewAvailabilityLabel = (entry: LinearAlgebraComicEntry, lang: ComicLanguage): {
  text: string
  ready: boolean
} => {
  const hasDe = Boolean(entry.de.imagePath)
  const hasEn = Boolean(entry.en.imagePath)
  if (hasDe && hasEn) {
    return {
      text: lang === 'en' ? '2K + OER PDF (DE · EN)' : '2K + OER-PDF (DE · EN)',
      ready: true,
    }
  }
  if (hasDe) {
    return {
      text: lang === 'en' ? 'Available (DE) · EN in QA' : 'Verfügbar (DE) · EN in QS',
      ready: true,
    }
  }
  if (hasEn) {
    return {
      text: lang === 'en' ? 'Available (EN) · DE in QA' : 'Verfügbar (EN) · DE in QS',
      ready: true,
    }
  }
  return {
    text: lang === 'en' ? 'Storyboard ready · 2K PNG in QA' : 'Storyboard bereit · 2K-PNG in QS',
    ready: false,
  }
}

const buildLearningResourceJsonLd = (
  comic: LinearAlgebraComicEntry,
  edition: ComicEdition,
  lang: ComicLanguage,
  origin: string,
) => {
  const canonicalUrl = `${origin}${buildComicRoutePath(comic, lang)}`
  const encodings = [
    ...(edition.oerPdfPath
      ? [
          {
            '@type': 'MediaObject',
            encodingFormat: 'application/pdf',
            contentUrl: `${origin}${edition.oerPdfPath}`,
            name: `${edition.title} (DIN-A4 OER PDF, CC BY 4.0)`,
          },
        ]
      : []),
    ...(edition.imagePath
      ? [
          {
            '@type': 'ImageObject',
            encodingFormat: 'image/png',
            contentUrl: `${origin}${edition.imagePath}`,
            width: 1512,
            height: 2688,
            caption: edition.altText,
          },
        ]
      : []),
  ]

  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    '@id': canonicalUrl,
    url: canonicalUrl,
    name: edition.title,
    description: edition.coreIdea,
    inLanguage: lang,
    isAccessibleForFree: true,
    license: 'https://creativecommons.org/licenses/by/4.0/',
    learningResourceType: ['Educational Comic', 'Handout', 'Worksheet'],
    educationalLevel:
      lang === 'en'
        ? ['Upper Secondary (Sek II)', 'Undergraduate / 1st-Year University STEM']
        : ['Gymnasiale Oberstufe (Sek II)', 'Studienbeginn / 1. Semester MINT'],
    teaches: edition.goalTitle,
    keywords: edition.keywords.join(', '),
    educationalAlignment: {
      '@type': 'AlignmentObject',
      alignmentType: 'teaches',
      educationalFramework:
        lang === 'en' ? 'SkillPilot Linear Algebra & Secondary Bridge' : 'SkillPilot Lineare Algebra & Gymnasial-Brücke',
      targetName: edition.curriculumAnchor,
    },
    isPartOf: {
      '@type': 'Course',
      name: `${LINEAR_ALGEBRA_U1_META.courseTitle[lang]} — ${LINEAR_ALGEBRA_U1_META.unitTitle[lang]}`,
      provider: {
        '@type': 'Organization',
        name: 'SkillPilot',
        url: origin,
      },
    },
    ...(encodings.length > 0 ? { encoding: encodings } : {}),
  }
}

export const ComicView: React.FC = () => {
  const { language, setLanguage } = useLanguage()
  const { courseId, unitId, slug, lang } = useParams<{
    courseId?: string
    unitId?: string
    slug?: string
    lang?: string
  }>()

  const hasExplicitComicSlug = Boolean(courseId && unitId && slug)
  const activeLanguage = useMemo(
    () => resolveComicLanguage(lang, hasExplicitComicSlug, language),
    [hasExplicitComicSlug, lang, language],
  )
  const routeKey = `${courseId ?? ''}:${unitId ?? ''}:${slug ?? ''}:${activeLanguage}`
  const [zoomedRouteKey, setZoomedRouteKey] = useState<string | null>(null)
  const zoomed = zoomedRouteKey === routeKey
  const toggleZoom = () => {
    setZoomedRouteKey((current) => (current === routeKey ? null : routeKey))
  }

  useEffect(() => {
    if (language !== activeLanguage) {
      setLanguage(activeLanguage)
    }
  }, [activeLanguage, language, setLanguage])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [routeKey])

  const comic = useMemo(
    () => findLinearAlgebraComic(courseId, unitId, slug),
    [courseId, slug, unitId],
  )

  // Normalize explicit `/de` suffix on a detail route to the canonical package URL without `/de`.
  if (comic && lang?.toLowerCase() === 'de') {
    return <Navigate to={buildComicRoutePath(comic, 'de')} replace />
  }

  // Normalize unknown language suffixes on a valid comic slug.
  if (comic && lang && lang.toLowerCase() !== 'en' && lang.toLowerCase() !== 'de') {
    return <Navigate to={buildComicRoutePath(comic, 'de')} replace />
  }

  const de = activeLanguage === 'de'
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://skillpilot.com'

  // Overview mode: `/comics` (or `/comics/linear-algebra`, `/comics/linear-algebra/u1`)
  if (!hasExplicitComicSlug) {
    const isUnknownCollection =
      (courseId && courseId !== 'linear-algebra') || (unitId && unitId !== 'u1')

    return (
      <div className="min-h-screen bg-chat-bg text-text-primary px-4 py-8 sm:px-6 lg:px-10 flex justify-center">
        <div className="max-w-5xl w-full space-y-8">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border-color pb-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-sm text-text-secondary">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 hover:text-text-primary transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {de ? 'Zur Startseite' : 'Back to start'}
                </Link>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 text-sky-400 font-medium">
                  <BookOpen className="h-4 w-4" />
                  {de ? 'SkillPilot Ideen-Comics & OER-Lernblätter' : 'SkillPilot Idea Comics & OER Handouts'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {LINEAR_ALGEBRA_U1_META.courseTitle[activeLanguage]} —{' '}
                {LINEAR_ALGEBRA_U1_META.unitTitle[activeLanguage]}
              </h1>
              <p className="text-sm sm:text-base text-text-secondary max-w-3xl">
                {LINEAR_ALGEBRA_U1_META.subtitle[activeLanguage]}
              </p>
            </div>

            <div
              className="inline-flex self-start rounded-lg border border-border-color bg-sidebar-bg p-1 text-xs font-semibold"
              role="group"
              aria-label={de ? 'Sprache wählen' : 'Select language'}
            >
              <button
                type="button"
                onClick={() => setLanguage('de')}
                aria-pressed={de}
                className={`rounded-md px-3 py-1.5 transition-colors ${
                  de ? 'bg-sky-600 text-white' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Deutsch
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={!de}
                className={`rounded-md px-3 py-1.5 transition-colors ${
                  !de ? 'bg-sky-600 text-white' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                English
              </button>
            </div>
          </header>

          {isUnknownCollection && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              {de
                ? 'Die angeforderte Comic-Sammlung wurde nicht gefunden. Hier siehst du die verfügbaren Comics zu Lineare Algebra · Einheit U1.'
                : 'The requested comic collection was not found. Showing available comics for Linear Algebra · Unit U1.'}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {LINEAR_ALGEBRA_U1_COMICS.map((entry) => {
              const edition = entry[activeLanguage]
              const availability = overviewAvailabilityLabel(entry, activeLanguage)
              const targetLang: ComicLanguage =
                edition.imagePath || !entry[de ? 'en' : 'de'].imagePath
                  ? activeLanguage
                  : de
                    ? 'en'
                    : 'de'

              return (
                <div
                  key={entry.routeSlug}
                  className="rounded-xl border border-border-color bg-sidebar-bg/70 p-5 hover:border-sky-500/60 transition-colors flex flex-col justify-between gap-4"
                >
                  <Link to={buildComicRoutePath(entry, targetLang)} className="group space-y-2.5 block">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-text-secondary">
                        U1 · {String(entry.order).padStart(2, '0')}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-medium ${
                          availability.ready
                            ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                            : 'border-slate-500/30 bg-slate-500/15 text-slate-300'
                        }`}
                      >
                        {availability.ready ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                        {availability.text}
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold group-hover:text-sky-400 transition-colors">
                      {edition.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-text-secondary line-clamp-3">
                      {edition.coreIdea}
                    </p>
                    <p className="text-[11px] text-text-secondary/90 pt-1">
                      <span className="font-semibold text-sky-400">
                        {de ? 'Lehrplan: ' : 'Curriculum: '}
                      </span>
                      {edition.curriculumAnchor}
                    </p>
                  </Link>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-border-color/60 text-xs">
                    <Link
                      to={buildComicRoutePath(entry, targetLang)}
                      className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-medium"
                    >
                      <span>{de ? 'Ideen-Comic öffnen' : 'Open idea comic'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    {edition.oerPdfPath && (
                      <a
                        href={edition.oerPdfPath}
                        download
                        className="inline-flex items-center gap-1.5 rounded-md border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 font-medium text-sky-300 hover:bg-sky-500/20 transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {de ? 'A4-OER-PDF' : 'A4 OER PDF'}
                      </a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <footer className="rounded-xl border border-border-color bg-sidebar-bg/50 p-4 text-xs text-text-secondary space-y-1">
            <p>
              {de
                ? 'Freies Unterrichtsmaterial (OER · CC BY 4.0) & KI-Transparenz (Art. 50 KI-VO): Jedes Blatt darf kostenlos im Unterricht, in Arbeitsblättern und Lernplattformen (Moodle, IServ, Teams) unter Namensnennung „SkillPilot (skillpilot.com)“ eingesetzt werden. Erzeugt mit Google Gemini Notebook (Nano Banana 3) ausschließlich aus eigenen SkillPilot-Lehrtexten und vor Freischaltung mehrstufig fachlich geprüft (Gate S/V/H). Das vollständige Lernen bleibt jederzeit auch allein im Coach-Chat möglich.'
                : 'Open Educational Resources (OER · CC BY 4.0) & AI Transparency (EU AI Act Art. 50): Every 1-page handout may be freely printed, shared, and embedded in classrooms and LMS courses with attribution to “SkillPilot (skillpilot.com)”. Generated with Google Gemini Notebook (Nano Banana 3) exclusively from first-party SkillPilot teaching texts and verified through multi-stage math & pixel QA gates (Gate S/V/H). Full learning always remains possible in Coach Chat alone.'}
            </p>
          </footer>
        </div>
      </div>
    )
  }

  // Unknown comic slug
  if (!comic) {
    return (
      <div className="min-h-screen bg-chat-bg text-text-primary px-4 py-12 flex justify-center">
        <div className="max-w-xl w-full rounded-xl border border-border-color bg-sidebar-bg p-6 space-y-4">
          <h1 className="text-xl font-bold">
            {de ? 'Ideen-Comic nicht gefunden' : 'Idea comic not found'}
          </h1>
          <p className="text-sm text-text-secondary">
            {de
              ? 'Unter dieser Adresse ist kein Lernziel-Comic hinterlegt.'
              : 'No learning-goal comic exists at this address.'}
          </p>
          <Link
            to="/comics"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            {de ? 'Zur Übersicht Einheit U1' : 'Back to Unit U1 overview'}
          </Link>
        </div>
      </div>
    )
  }

  const edition = comic[activeLanguage]
  const alternateLang: ComicLanguage = de ? 'en' : 'de'
  const alternateEdition = comic[alternateLang]
  const badge = qaBadgeCopy(edition.qaStatus, activeLanguage)
  const prevComic = LINEAR_ALGEBRA_U1_COMICS[comic.order - 2]
  const nextComic = LINEAR_ALGEBRA_U1_COMICS[comic.order]
  const cockpitGoalPath = `/learner/${comic.goalId}?l=${LINEAR_ALGEBRA_LANDSCAPE_ID}`
  const jsonLd = buildLearningResourceJsonLd(comic, edition, activeLanguage, origin)

  return (
    <div className="min-h-screen bg-chat-bg text-text-primary px-4 py-6 sm:px-6 lg:px-10 flex justify-center">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className={`${zoomed ? 'max-w-5xl' : 'max-w-3xl'} w-full space-y-6 transition-all`}>
        {/* Top Navigation Bar */}
        <nav
          aria-label={de ? 'Comic-Navigation' : 'Comic navigation'}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-border-color pb-4"
        >
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Link
              to="/comics"
              className="inline-flex items-center gap-1.5 text-text-secondary hover:text-text-primary transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              {de ? 'Alle U1-Comics' : 'All U1 comics'}
            </Link>
            <span className="text-text-secondary" aria-hidden="true">
              ·
            </span>
            <Link
              to={cockpitGoalPath}
              className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 transition-colors"
            >
              <Compass className="h-4 w-4" />
              {de ? 'Zum Lernziel im Cockpit' : 'Open goal in Cockpit'}
            </Link>
          </div>

          <div
            className="inline-flex rounded-lg border border-border-color bg-sidebar-bg p-1 text-xs font-semibold"
            role="group"
            aria-label={de ? 'Sprachausgabe' : 'Language edition'}
          >
            <Link
              to={buildComicRoutePath(comic, 'de')}
              aria-current={de ? 'page' : undefined}
              className={`rounded-md px-3 py-1.5 transition-colors ${
                de ? 'bg-sky-600 text-white' : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Deutsch
            </Link>
            <Link
              to={buildComicRoutePath(comic, 'en')}
              aria-current={!de ? 'page' : undefined}
              className={`rounded-md px-3 py-1.5 transition-colors ${
                !de ? 'bg-sky-600 text-white' : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              English
            </Link>
          </div>
        </nav>

        {/* Header */}
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md bg-sidebar-bg border border-border-color px-2.5 py-1 font-mono text-text-secondary">
              {LINEAR_ALGEBRA_U1_META.courseTitle[activeLanguage]} · U1-
              {String(comic.order).padStart(2, '0')}
            </span>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${badge.className}`}>
              <Sparkles className="h-3.5 w-3.5" />
              {badge.label}
            </span>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-medium text-emerald-300">
              OER · CC BY 4.0
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{edition.title}</h1>
          <p className="text-xs sm:text-sm text-text-secondary">
            <span className="font-semibold text-text-primary">
              {de ? 'Lernziel:' : 'Learning goal:'}
            </span>{' '}
            {edition.goalTitle}
          </p>

          {/* Curriculum Anchoring & Learning-Path Strip (for Teachers & Self-Learners) */}
          <div className="rounded-xl border border-border-color bg-sidebar-bg/70 p-3.5 text-xs space-y-2">
            <div className="flex flex-wrap items-center gap-1.5 text-text-secondary">
              <span className="font-semibold text-sky-400">
                {de ? 'Platz im Lernpfad:' : 'Place in learning path:'}
              </span>
              <span>{edition.learningPath.before}</span>
              <span aria-hidden="true">→</span>
              <span className="rounded bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 font-semibold text-sky-300">
                {edition.learningPath.current}
              </span>
              <span aria-hidden="true">→</span>
              <span>{edition.learningPath.next}</span>
            </div>
            <div className="flex items-start gap-1.5 text-text-secondary leading-relaxed">
              <GraduationCap className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-text-primary">
                  {de ? 'Lehrplan-Einordnung (Schule & Hochschule): ' : 'Curriculum fit (School & University): '}
                </span>
                {edition.curriculumAnchor}
              </div>
            </div>
          </div>
        </header>

        {/* Main Comic Image or In-Preparation Fallback */}
        {edition.imagePath ? (
          <figure className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              {edition.oerPdfPath ? (
                <a
                  href={edition.oerPdfPath}
                  download
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-3.5 py-2 font-semibold text-white hover:bg-sky-500 transition-colors shadow-sm"
                >
                  <Download className="h-4 w-4" />
                  {de
                    ? 'Als DIN-A4-Unterrichtsblatt herunterladen (PDF · CC BY 4.0)'
                    : 'Download 1-Page A4 Classroom Handout (PDF · CC BY 4.0)'}
                </a>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleZoom}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-color bg-sidebar-bg px-3 py-1.5 font-medium text-text-secondary hover:text-text-primary transition-colors"
                >
                  {zoomed ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  {zoomed
                    ? de
                      ? 'Kompaktansicht'
                      : 'Fit to column'
                    : de
                      ? 'Großansicht (2K)'
                      : 'Zoom (2K)'}
                </button>
                <a
                  href={edition.imagePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-color bg-sidebar-bg px-3 py-1.5 font-medium text-text-secondary hover:text-text-primary transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {de ? '2K-PNG' : '2K PNG'}
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border-color bg-slate-950/60 shadow-xl">
              <img
                src={edition.imagePath}
                alt={edition.altText}
                width={1512}
                height={2688}
                loading="eager"
                decoding="async"
                onClick={toggleZoom}
                title={
                  de
                    ? 'Klicken zum Umschalten der Vergrößerung'
                    : 'Click to toggle zoom'
                }
                className="w-full h-auto block cursor-zoom-in select-none"
              />
            </div>

            <figcaption className="text-xs text-text-secondary leading-relaxed flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-1">
              <span>
                {de
                  ? 'KI-generierter Lerncomic (Google Gemini Notebook / Nano Banana 3) aus eigenen SkillPilot-Lehrtexten · Fachlich geprüft · Freie OER-Lizenz: CC BY 4.0'
                  : 'AI-generated learning comic (Google Gemini Notebook / Nano Banana 3) from first-party SkillPilot teaching texts · Math-reviewed · Open OER License: CC BY 4.0'}
              </span>
              <span className="font-mono text-[11px] opacity-80">1512 × 2688 px</span>
            </figcaption>
          </figure>
        ) : (
          <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-amber-300 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-amber-200">
                  {de
                    ? '2K-Comicseite aktuell in der geometrischen Qualitätsprüfung (Gate V)'
                    : '2K comic image currently in geometric pixel QA (Gate V)'}
                </h2>
                <p className="text-sm text-amber-100/90 leading-relaxed">
                  {de
                    ? 'Das Storyboard dieses Lernziels ist fachlich abgenommen (Gate S). Das hochauflösende 2K-Bild samt A4-OER-PDF wird freigeschaltet, sobald alle Koordinaten, Vektorpfeile und Beschriftungen die blinde Pixelprüfung bestanden haben. Unten findest du bereits die vollständige 4-Panel-Kernidee.'
                    : 'The storyboard for this learning goal has passed didactic review (Gate S). The 2K image and A4 OER PDF are published as soon as every coordinate, arrow, and formula passes blind pixel QA (Gate V). You can already read the complete 4-panel concept breakdown below.'}
                </p>
                {alternateEdition.imagePath && (
                  <p className="pt-1">
                    <Link
                      to={buildComicRoutePath(comic, alternateLang)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
                    >
                      {de
                        ? 'Geprüfte englische 2K-Ausgabe & A4-PDF jetzt ansehen'
                        : 'View verified German 2K edition & A4 PDF now'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Core Idea & Stumbling Block Summary + Accessible 4-Panel Transcript */}
        <section
          aria-label={de ? 'Kernidee und barrierefreie Panel-Beschreibung' : 'Core idea and accessible panel transcript'}
          className="rounded-xl border border-border-color bg-sidebar-bg/70 p-5 space-y-4"
        >
          <div className="space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-sky-400">
              {de ? 'Tragende Grundidee' : 'Core Intuition'}
            </h2>
            <p className="text-sm sm:text-base text-text-primary leading-relaxed">
              {edition.coreIdea}
            </p>
          </div>

          <div className="rounded-lg border border-border-color bg-chat-bg/60 p-3.5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <HelpCircle className="h-3.5 w-3.5" />
              {de ? 'Typischer Denkstolperstein (Mias Frage)' : 'Classic Stumbling Block (Mia’s Question)'}
            </div>
            <p className="text-sm italic text-text-secondary">{edition.stumblingBlock}</p>
          </div>

          <details open={!edition.imagePath} className="group pt-1">
            <summary className="cursor-pointer text-xs sm:text-sm font-semibold text-sky-400 hover:text-sky-300 select-none">
              {de
                ? 'Barrierefreie 4-Panel-Beschreibung & offene Denkfrage (für Unterricht & Coach-Chat)'
                : 'Accessible 4-panel transcript & open question (for classroom & Coach Chat)'}
            </summary>
            <div className="mt-3 space-y-3 text-sm text-text-secondary">
              <ol className="space-y-2 list-decimal list-inside">
                {edition.panels.map((panelText, index) => (
                  <li key={index} className="leading-relaxed">
                    {panelText}
                  </li>
                ))}
              </ol>
              <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 p-3 text-text-primary">
                <span className="font-semibold text-sky-300">
                  {de ? 'Offene Impulsfrage (Plenum / Coach-Chat): ' : 'Open discussion prompt (Classroom / Coach Chat): '}
                </span>
                {edition.openQuestion}
              </div>
            </div>
          </details>
        </section>

        {/* Prev / Next Navigation within Unit U1 */}
        <nav
          aria-label={de ? 'Vorheriger und nächster Lerncomic' : 'Previous and next learning comic'}
          className="grid gap-3 sm:grid-cols-2 pt-2"
        >
          {prevComic ? (
            <Link
              to={buildComicRoutePath(prevComic, activeLanguage)}
              className="rounded-xl border border-border-color bg-sidebar-bg/60 p-4 hover:border-sky-500/60 transition-colors flex items-center gap-3"
            >
              <ArrowLeft className="h-4 w-4 text-sky-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs text-text-secondary">
                  {de ? 'Vorheriges Lernziel' : 'Previous goal'} · U1-
                  {String(prevComic.order).padStart(2, '0')}
                </div>
                <div className="text-sm font-semibold truncate">
                  {prevComic[activeLanguage].title}
                </div>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextComic ? (
            <Link
              to={buildComicRoutePath(nextComic, activeLanguage)}
              className="rounded-xl border border-border-color bg-sidebar-bg/60 p-4 hover:border-sky-500/60 transition-colors flex items-center justify-end gap-3 text-right"
            >
              <div className="min-w-0">
                <div className="text-xs text-text-secondary">
                  {de ? 'Nächstes Lernziel' : 'Next goal'} · U1-
                  {String(nextComic.order).padStart(2, '0')}
                </div>
                <div className="text-sm font-semibold truncate">
                  {nextComic[activeLanguage].title}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-sky-400 shrink-0" />
            </Link>
          ) : (
            <div />
          )}
        </nav>
      </div>
    </div>
  )
}
