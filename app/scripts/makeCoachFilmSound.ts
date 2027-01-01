/**
 * Builds the sound of a film from its recorded lines: `npx tsx scripts/makeCoachFilmSound.ts <coach|quickstart> <folder>`.
 * The folder holds one mono WAV file of 24 kHz for each line, in `de/` and `en/`. The lines were spoken by the
 * artificial voices that provenance.json beside the finished tracks names. A line that is not in the folder stays as it
 * is: it is taken from the present track, at the place that provenance.json names. Such a copy of a copy loses a little,
 * so the first recordings belong into the folder too, if they are still there. First the length of every line is
 * written, because the pictures take their moments from it, then the track is mixed to these moments.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { FilmLine } from '../src/components/coachFilm/filmReel'

const RATE = 24000, LANGUAGES = ['de', 'en'] as const
type Language = typeof LANGUAGES[number]
interface Timeline { lines: Readonly<Record<string, FilmLine>>; end: number; moments?: { shot: number } }
const FILMS: Readonly<Record<string, { lengths: string; bits: string; timelines: () => Promise<Readonly<Record<Language, Timeline>>> }>> = {
  coach: { lengths: 'coachFilm/filmVoices.ts', bits: '56k', timelines: async () => (await import('../src/components/coachFilm/filmScript')).TIMELINES },
  quickstart: { lengths: 'quickstartFilm/quickstartVoices.ts', bits: '48k', timelines: async () => (await import('../src/components/quickstartFilm/quickstartScript')).QUICKSTART_TIMELINES },
}
const [name, folder, step] = process.argv.slice(2), film = FILMS[name]
if (!film || !folder) throw new Error('Name the film (coach or quickstart) and the folder with its recorded lines.')
const app = fileURLToPath(new URL('..', import.meta.url)), target = join(app, `public/media/${name}-film`), origin = join(target, 'provenance.json'), timelines = await film.timelines()
/** `recorded` is the day of the newest recording. `lines` says where each line stands in the track, and how long it is, in seconds. */
const provenance = JSON.parse(readFileSync(origin, 'utf8')) as { recorded: string; sha256: Record<string, string>; lines?: Record<Language, Record<string, readonly [at: number, seconds: number]>> }
let newest = 0

const samples = (bytes: Buffer) => new Int16Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length - bytes.length % 2))
function recorded(language: Language, line: string) {
  const file = join(folder, language, `${line}.wav`), place = provenance.lines?.[language]?.[line]
  if (!existsSync(file) && place) return samples(execFileSync('ffmpeg', ['-v', 'error', '-i', join(target, `${language}.m4a`), '-ss', String(place[0]), '-t', String(place[1]), '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-'], { maxBuffer: 2 ** 26 }))
  const bytes = readFileSync(file)
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.readUInt32LE(24) !== RATE || bytes.readUInt16LE(22) !== 1) throw new Error(`${file} is no mono WAV file of ${RATE} Hz`)
  newest = Math.max(newest, statSync(file).mtimeMs)
  return samples(bytes.subarray(44))
}

if (step !== 'mix') {
  const seconds = (language: Language) => `{ ${Object.keys(timelines[language].lines).map(line => `${line}: ${(recorded(language, line).length / RATE).toFixed(2)}`).join(', ')} }`
  writeFileSync(join(app, 'src/components', film.lengths), `/** Written by scripts/makeCoachFilmSound.ts: how long each line is spoken, in seconds. */\nexport const VOICE_SECONDS = {\n${LANGUAGES.map(language => `  ${language}: ${seconds(language)},\n`).join('')}} as const\n`)
  // The moments of the pictures follow from these lengths, so they are read anew.
  execFileSync(process.execPath, [...process.execArgv, process.argv[1], name, folder, 'mix'], { stdio: 'inherit' })
} else {
  const places = Object.fromEntries(LANGUAGES.map(language => {
    const { lines, moments, end } = timelines[language], voices = Object.entries(lines).map(([line, { at }]) => ({ line, at, sound: recorded(language, line) }))
    const found = Object.fromEntries(voices.map(({ line, at, sound }) => [line, [Number(at.toFixed(3)), Number((sound.length / RATE).toFixed(3))] as const]))
    if (!existsSync(join(folder, language)) && JSON.stringify(found) === JSON.stringify(provenance.lines?.[language])) {
      console.log(`${language}: nothing new, the track stays`)
      return [language, found]
    }
    const track = new Float32Array(Math.round(end * RATE))
    const add = (sound: ArrayLike<number>, at: number) => { for (let index = 0, start = Math.round(at * RATE); index < sound.length && start + index < track.length; index++) track[start + index] += sound[index] }
    for (const { at, sound } of voices) add(sound, at)
    // The shutter of Mia's phone: two short clicks of noise.
    let noise = 7, low = 0
    if (moments) for (const [at, length, loud] of [[0, .007, 5200], [.075, .011, 3800]] as const) add(Float32Array.from({ length: Math.round(length * 4 * RATE) }, (_, index) => {
      noise = (noise * 16807) % 2147483647
      const white = noise / 1073741823.5 - 1
      low += (white - low) * .35
      return (white - low) * loud * Math.exp(-index / RATE / length)
    }), moments.shot + at)
    const pcm = Buffer.alloc(track.length * 2)
    track.forEach((value, index) => pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(value))), index * 2))
    const file = join(target, `${language}.m4a`)
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-af', 'alimiter=limit=0.89:level=false:latency=true', '-c:a', 'aac', '-b:a', film.bits, '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', file], { input: pcm })
    provenance.sha256[`${language}.m4a`] = createHash('sha256').update(readFileSync(file)).digest('hex')
    console.log(`${language}: ${end.toFixed(1)} seconds, ${Math.round(readFileSync(file).length / 1024)} KB`)
    return [language, found]
  })) as NonNullable<typeof provenance.lines>
  // One line of the file for each line of the film.
  writeFileSync(origin, `${JSON.stringify({ ...provenance, recorded: newest ? new Date(newest).toLocaleDateString('sv') : provenance.recorded, lines: places }, null, 2).replace(/\[\s+([\d.]+),\s+([\d.]+)\s+\]/gu, '[$1, $2]')}\n`)
}
