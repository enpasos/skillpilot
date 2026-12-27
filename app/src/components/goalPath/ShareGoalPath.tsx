import { useEffect, useState } from 'react'
import { Check, Share2 } from 'lucide-react'

type Props = { address: string; title: string; language: 'de' | 'en' }

/** A phone opens its own way to send something; everywhere else the address is copied. */
const sharesByDevice = () => typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches

export function ShareGoalPath({ address, title, language }: Props) {
  const label = (de: string, en: string) => language === 'en' ? en : de
  const url = new URL(address, window.location.origin).href
  const [result, setResult] = useState<'copied' | 'shown' | null>(null)
  useEffect(() => {
    if (result !== 'copied') return
    const timeout = window.setTimeout(() => setResult(null), 2500)
    return () => window.clearTimeout(timeout)
  }, [result])
  const share = async () => {
    if (sharesByDevice()) {
      try {
        await navigator.share({ title: label(`Der ganze Weg zu: ${title}`, `The whole path to: ${title}`), url })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setResult('copied')
    } catch {
      // Without access to the clipboard the address itself is shown, ready to be selected.
      setResult('shown')
    }
  }
  return <>
    <button type="button" className="is-primary" data-testid="goal-path-share" onClick={() => void share()}>
      {result === 'copied' ? <Check size={16} aria-hidden="true" /> : <Share2 size={16} aria-hidden="true" />}
      <span aria-live="polite">{result === 'copied' ? label('Link kopiert', 'Link copied') : label('Weg teilen', 'Share this path')}</span></button>
    {result === 'shown' && <input readOnly value={url} data-testid="goal-path-address" aria-label={label('Adresse dieses Weges', 'Address of this path')}
      ref={element => element?.select()} />}
  </>
}
