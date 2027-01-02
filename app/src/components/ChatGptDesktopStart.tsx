import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { Bot, ExternalLink, KeyRound } from 'lucide-react'
import type { OpenAiMcpStartResponse } from '../coachVariants/openAiMcp/request'
import { useLanguage } from '../contexts/LanguageContext'
import { useTranslation } from '../hooks/useTranslation'
import { buildChatGptDesktopLocalChatUrl, CHATGPT_DESKTOP_SETUP_GUIDE_PATH } from '../utils/chatGptDesktopBeta'
import { chatGptDirectoryUrl } from '../coachVariants/openAiMcp/directory'

interface Props {
  mode?: 'desktop' | 'review' | 'mobile-test' | 'directory'
  onPrepare: () => Promise<OpenAiMcpStartResponse | null>
}

interface Handoff {
  learningSessionId: string
  prompt: string
  chatUrl: string
  expiresAt: number
}

/**
 * Only the desktop beta opens a local draft. For all other starts,
 * the learner explicitly copies the session message into their chosen chat.
 */
export function ChatGptDesktopStart({ onPrepare, mode = 'desktop' }: Props) {
  const { language } = useLanguage()
  const english = language === 'en'
  const { chatGptDesktop: copy, chatGptMobileTest: mobile, chatGptDirectory: directory } = useTranslation().startPage.login
  const mobileStart = mode === 'mobile-test' || mode === 'directory'
  const [prepared, setPrepared] = useState<Handoff | 'expired' | null>(null)
  const handoff = prepared === 'expired' ? null : prepared
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  const manualMessage = useRef<HTMLDetailsElement>(null)
  const inFlight = useRef(false)
  const promptField = useRef<HTMLTextAreaElement>(null)
  const chatLink = useRef<HTMLAnchorElement>(null)
  const openedSessionId = useRef('')

  async function start() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    if (!mobileStart) setPrepared(null)
    setFailed(false)
    try {
      const session = await onPrepare()
      // Keep a valid message if the learner cancels a new start.
      if (!session) return
      const expiresAt = Date.parse(session.expiresAt)
      setCopied(false)
      setCopyFailed(false)
      setPrepared(mobileStart && expiresAt <= Date.now() ? 'expired' : {
        learningSessionId: session.learningSessionId,
        prompt: session.prompt,
        chatUrl: mode === 'desktop' ? buildChatGptDesktopLocalChatUrl(session.prompt) : '',
        expiresAt,
      })
    } catch {
      // Never put a session capability or backend response in logs or error copy.
      setFailed(true)
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  const discardExpired = useCallback(() => {
    if (!mobileStart || !handoff || Date.now() < handoff.expiresAt) return false
    setPrepared(current => current === handoff ? 'expired' : current)
    return true
  }, [handoff, mobileStart])

  function guardMessage(event: SyntheticEvent) {
    if (!discardExpired()) return
    event.preventDefault()
    event.stopPropagation()
  }

  useEffect(() => {
    if (!mobileStart || !handoff) return
    // A phone can suspend the tab (including timers) while ChatGPT is open.
    let timer: number
    const check = () => {
      window.clearTimeout(timer)
      if (!discardExpired()) {
        timer = window.setTimeout(check, Math.min(handoff.expiresAt - Date.now(), 2_147_483_647))
      }
    }
    check()
    window.addEventListener('pageshow', check)
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pageshow', check)
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [discardExpired, handoff, mobileStart])

  useEffect(() => {
    // The click that requested the session also opens the chat: follow the
    // app link once per session. The same link stays visible for a retry.
    if (!handoff || !chatLink.current || openedSessionId.current === handoff.learningSessionId) return
    openedSessionId.current = handoff.learningSessionId
    chatLink.current.click()
  }, [handoff])

  async function copyPrompt() {
    if (!handoff || discardExpired()) return
    const field = promptField.current
    setCopied(false)
    setCopyFailed(false)
    try {
      await navigator.clipboard.writeText(handoff.prompt)
      if (field === promptField.current && !discardExpired()) setCopied(true)
    } catch {
      if (field !== promptField.current || discardExpired()) return
      if (manualMessage.current) {
        manualMessage.current.open = true
        setCopyFailed(true)
      }
      promptField.current?.focus()
      promptField.current?.select()
    }
  }

  const promptControl = handoff && <>
    <label className="mt-2 block text-text-primary">
      {copy.promptLabel}
      <textarea ref={promptField} readOnly value={handoff.prompt} rows={3}
        className="mt-1 w-full rounded border border-border-color bg-white p-2 dark:bg-slate-950" />
    </label>
    <button type="button" onClick={() => void copyPrompt()}
      className="mt-2 min-h-10 rounded-full border border-border-color bg-white px-4 py-2 font-semibold text-text-primary dark:bg-slate-900">
      {copied ? copy.promptCopied : copy.copyPrompt}
    </button>
  </>

  if (mobileStart) return (
    <section data-testid={mode === 'directory' ? 'chatgpt-directory-start' : 'chatgpt-mobile-test'}
      aria-label={mode === 'directory' ? directory.title : mobile.title}
      className="space-y-2 rounded-xl border border-sky-300 bg-sky-50/70 px-3 pb-3 pt-1 text-sm text-text-primary dark:border-sky-700 dark:bg-sky-950/20">
      {!handoff ? <>
        {prepared === 'expired' ? <p role="status">{mobile.expired}</p> : <div>
          <a href={chatGptDirectoryUrl ?? 'https://chatgpt.com/plugins'} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
            {chatGptDirectoryUrl ? directory.connect : mobile.plugins}
            <ExternalLink size={16} aria-hidden="true" />
          </a>
          <p className="text-[13px] leading-snug">{chatGptDirectoryUrl ? directory.setup : mobile.check}</p>
        </div>}
        <button type="button" onClick={() => void start()} disabled={busy}
          className="min-h-12 w-full rounded-full bg-sky-700 px-4 py-2 font-semibold text-white disabled:opacity-50">
          {busy ? mobile.preparing : directory.start}
        </button>
      </> : <>
        <button type="button" onClick={() => void copyPrompt()} aria-live="polite" disabled={busy}
          className={`min-h-12 w-full rounded-full px-4 py-2 font-semibold ${copied || copyFailed
            ? 'border border-sky-500' : 'bg-sky-700 text-white'}`}>
          {copied ? mobile.copied : mobile.copy}
        </button>
        <details ref={manualMessage} key={handoff.learningSessionId} onClickCapture={guardMessage} onCopy={guardMessage}>
          <summary className="cursor-pointer py-2">{mobile.manual}</summary>
          {copyFailed && <p role="alert">{mobile.copyFailed}</p>}
          <textarea ref={promptField} aria-label={mobile.manual} value={handoff.prompt} readOnly rows={5}
            autoComplete="off" spellCheck={false} onClick={event => event.currentTarget.select()}
            className="mt-1 w-full rounded border border-border-color bg-white p-2 text-base dark:bg-slate-950" />
        </details>
        <p>{mobile.send}</p>
        <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" onClick={guardMessage}
          className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-4 py-2 font-semibold ${copied || copyFailed
            ? 'bg-sky-700 text-white' : 'border border-sky-500'}`}>
          {mobile.openChat} <ExternalLink size={16} aria-hidden="true" />
        </a>
        <p>{mobile.speak}</p>
        <button type="button" onClick={() => void start()} disabled={busy}
          className="min-h-11 underline underline-offset-4 disabled:opacity-50">
          {busy ? mobile.preparing : mobile.restart}
        </button>
      </>}
      {failed && <p role="alert">{copy.failed}</p>}
    </section>
  )

  if (mode === 'review') return (
    <section className="space-y-4">
      <button type="button" onClick={() => void start()} disabled={busy}
        className="rounded-full bg-sky-700 px-5 py-3 font-semibold text-white disabled:opacity-50">
        {busy ? copy.starting : english ? 'Start learning' : 'Lernen starten'}
      </button>
      {failed && <p role="alert">{english ? 'The learning session could not be started.' : 'Die Lernsession konnte nicht gestartet werden.'}</p>}
      {handoff && <div aria-live="polite" className="rounded-xl border border-border-color p-4">
        <h3 className="font-semibold">{english ? 'Send the first message in ChatGPT' : 'Die erste Nachricht in ChatGPT senden'}</h3>
        <ol className="my-3 list-decimal space-y-1 pl-5">
          <li><a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" className="underline">{english ? 'Open a new ChatGPT chat.' : 'Öffne einen neuen Chat in ChatGPT.'}</a></li>
          <li>{english ? 'Choose SkillPilot Coach.' : 'Wähle SkillPilot Coach.'}</li>
          <li>{english ? 'Copy the entire message below, paste it into the chat and press Send.' : 'Kopiere die vollständige Nachricht unten, füge sie in den Chat ein und wähle Senden.'}</li>
        </ol>
        {promptControl}
      </div>}
    </section>
  )

  // Same shape as the Claude start: one-time setup first, then the one primary action.
  return (
    <section data-testid="chatgpt-desktop-start" aria-label={copy.title}
      className="space-y-2.5 rounded-xl border border-sky-300 bg-sky-50/70 p-3 dark:border-sky-700 dark:bg-sky-950/20">
      <div>
        <ol aria-label={copy.setupTitle} className="space-y-2.5">
          <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
            <p className="min-w-0 flex-1 basis-56 text-xs leading-relaxed text-text-secondary">
              <span className="font-semibold text-text-primary">{copy.setupStepTitle}</span>
              {' '}
              {copy.setupStep}
            </p>
            <a href={CHATGPT_DESKTOP_SETUP_GUIDE_PATH} target="_blank" rel="noopener noreferrer"
              data-testid="chatgpt-desktop-setup-open"
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-sky-400 bg-white px-4 py-2 text-xs font-semibold text-sky-700 transition-colors hover:border-sky-500 hover:bg-sky-50 dark:bg-slate-900 dark:text-sky-200 dark:hover:bg-sky-950/40">
              <KeyRound size={14} />
              {copy.setupOpen}
            </a>
          </li>
          <li>
            <button type="button" data-testid="chatgpt-desktop-start-button" onClick={() => void start()} disabled={busy}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-sky-500 bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-sky-400 hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50">
              <Bot size={16} />
              {busy ? copy.starting : copy.start}
              <ExternalLink size={13} />
            </button>
          </li>
        </ol>

        <div aria-live="polite" className="space-y-2 [&:not(:empty)]:mt-2.5">
          {failed && <p role="alert" className="text-xs font-semibold text-amber-700 dark:text-amber-300">{copy.failed}</p>}
          {handoff && <div data-testid="chatgpt-desktop-handoff" className="space-y-2">
            <p role="status" className="text-xs font-semibold leading-relaxed text-sky-800 dark:text-sky-200">{copy.launched}</p>
            <a ref={chatLink} href={handoff.chatUrl} rel="noreferrer" data-testid="chatgpt-desktop-open-codex"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 underline hover:text-sky-600 dark:text-sky-300">
              {copy.openCodex}
              <ExternalLink size={12} />
            </a>
            {/* The app link can fail without any signal to this page, so the manual way stays one step away. */}
            <details data-testid="chatgpt-desktop-fallback" className="text-xs text-text-secondary">
              <summary className="cursor-pointer font-semibold text-text-primary">{copy.fallbackTitle}</summary>
              <p className="mt-2 leading-relaxed">{copy.fallbackHint}</p>
              {promptControl}
            </details>
          </div>}
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-text-secondary">{copy.hint}</p>
    </section>
  )
}
