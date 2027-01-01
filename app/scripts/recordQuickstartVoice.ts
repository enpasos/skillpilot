/**
 * Lets the artificial voice of the quickstart film speak its lines: `npx tsx scripts/recordQuickstartVoice.ts <folder> [de/home …]`.
 * It needs GEMINI_API_KEY in the environment or in `app/.env.local` and sends nothing but the lines of `quickstartScript.ts`
 * to Google. Each line is a recording of its own, so after a change of the words only this line is spoken anew.
 * Then somebody has to listen, before `scripts/makeCoachFilmSound.ts quickstart <folder>` mixes the track.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { QUICKSTART_TIMELINES } from '../src/components/quickstartFilm/quickstartScript'

const MODEL = 'gemini-3.8-flash-tts', VOICE = 'Sulafat', STYLE = 'lively, warm and cheerful', RATE = 24000, LEVEL = 3300
const [folder, ...only] = process.argv.slice(2), local = fileURLToPath(new URL('../.env.local', import.meta.url))
const key = process.env.GEMINI_API_KEY ?? (existsSync(local) ? /^GEMINI_API_KEY=(.+)$/mu.exec(readFileSync(local, 'utf8'))?.[1].trim() : undefined)
if (!folder || !key) throw new Error('Name the folder for the recordings, and put GEMINI_API_KEY into the environment or into app/.env.local.')

/** One line as the voice speaks it, 24000 samples a second. */
async function speak(text: string) {
  const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(90_000), headers: { 'content-type': 'application/json', 'x-goog-api-key': key! },
    body: JSON.stringify({
      model: MODEL, store: false, response_format: { type: 'audio', mime_type: 'audio/l16' }, generation_config: { speech_config: [{ voice: VOICE }] },
      input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style: STYLE }] }] }],
    }),
  })
  if (!response.ok) throw new Error(`Gemini answered "${text}" with ${response.status}`)
  const { steps } = await response.json() as { steps: { content?: { type: string; data?: string }[] }[] }, audio = steps.flatMap(({ content = [] }) => content).find(({ type }) => type === 'audio')
  if (!audio?.data) throw new Error(`Gemini spoke nothing for "${text}"`)
  const bytes = Buffer.from(audio.data, 'base64')
  return new Int16Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length - bytes.length % 2))
}

/** Only the words, all lines equally loud. A click or a breath that stands alone before or after them is no part of the line. */
function trimmed(samples: Int16Array) {
  const FRAME = RATE / 100, loudness = Array.from({ length: Math.floor(samples.length / FRAME) }, (_, index) => Math.hypot(...samples.subarray(index * FRAME, (index + 1) * FRAME)) / Math.sqrt(FRAME))
  const loud = [...loudness].sort((a, b) => a - b)[Math.floor(loudness.length * .9)], sounds: [number, number][] = []
  loudness.forEach((value, index) => { if (value < loud / 40) return; const last = sounds.at(-1); if (last && index - last[1] < 9) last[1] = index + 1; else sounds.push([index, index + 1]) })
  const words = sounds.filter(([from, to]) => to - from > 12 && Math.max(...loudness.slice(from, to)) > loud / 6), voiced = loudness.filter(value => value > loud / 8)
  const from = Math.max(0, words[0][0] - 5) * FRAME, to = Math.min(loudness.length, words.at(-1)![1] + 9) * FRAME, gain = LEVEL / Math.sqrt(voiced.reduce((sum, value) => sum + value * value, 0) / voiced.length), FADE = RATE / 100
  return Int16Array.from(samples.subarray(from, to), (value, index) => Math.max(-32767, Math.min(32767, value * gain * Math.min(1, index / FADE, (to - from - index) / FADE))))
}

function wave(samples: Int16Array) {
  const head = Buffer.alloc(44)
  head.write('RIFF', 0); head.writeUInt32LE(36 + samples.byteLength, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22)
  head.writeUInt32LE(RATE, 24); head.writeUInt32LE(RATE * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(samples.byteLength, 40)
  return Buffer.concat([head, Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength)])
}

const lines = (['de', 'en'] as const).flatMap(language => Object.entries(QUICKSTART_TIMELINES[language].lines).filter(([name]) => !only.length || only.includes(`${language}/${name}`)).map(([name, { text }]) => ({ language, name, text })))
const unknown = only.filter(wanted => !lines.some(({ language, name }) => wanted === `${language}/${name}`))
if (unknown.length) throw new Error(`The film has no line ${unknown.join(', ')}`)
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let line = lines.shift(); line; line = lines.shift()) {
    const { language, name, text } = line, samples = trimmed(await speak(text))
    mkdirSync(join(folder, language), { recursive: true })
    writeFileSync(join(folder, language, `${name}.wav`), wave(samples))
    console.log(`${language} ${name}: ${(samples.length / RATE).toFixed(2)} seconds`)
  }
}))
