/**
 * Builds the sound of the coach film from its recorded lines: `npx tsx scripts/makeCoachFilmSound.ts <folder>`.
 * The folder holds one mono WAV file of 24 kHz for each line, in `de/` and `en/`. The lines were spoken by the
 * artificial voices that provenance.json beside the finished tracks names. First the length of every line is
 * written, because the pictures take their moments from it, then the track is mixed to these moments.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { FilmLineName } from '../src/components/coachFilm/filmScript'

const RATE = 24000, LANGUAGES = ['de', 'en'] as const, [folder, step] = process.argv.slice(2)
const app = fileURLToPath(new URL('..', import.meta.url)), lengths = join(app, 'src/components/coachFilm/filmVoices.ts')
if (!folder) throw new Error('Name the folder with the recorded lines.')

function samplesOf(file: string) {
  const bytes = readFileSync(file)
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.readUInt32LE(24) !== RATE || bytes.readUInt16LE(22) !== 1) throw new Error(`${file} is no mono WAV file of ${RATE} Hz`)
  return new Int16Array(bytes.buffer.slice(bytes.byteOffset + 44, bytes.byteOffset + bytes.length - bytes.length % 2))
}
const lineFile = (language: string, name: string) => join(folder, language, `${name}.wav`)

if (step !== 'mix') {
  const { LINE_NAMES } = await import('../src/components/coachFilm/filmScript')
  const seconds = (language: string) => `{ ${LINE_NAMES.map(name => `${name}: ${(samplesOf(lineFile(language, name)).length / RATE).toFixed(2)}`).join(', ')} }`
  writeFileSync(lengths, `/** Written by scripts/makeCoachFilmSound.ts: how long each line is spoken, in seconds. */\nexport const VOICE_SECONDS = {\n${LANGUAGES.map(language => `  ${language}: ${seconds(language)},\n`).join('')}} as const\n`)
  // The moments of the pictures follow from these lengths, so they are read anew.
  execFileSync(process.execPath, [...process.execArgv, process.argv[1], folder, 'mix'], { stdio: 'inherit' })
} else {
  const { LINE_NAMES, TIMELINES } = await import('../src/components/coachFilm/filmScript')
  const target = join(app, 'public/media/coach-film')
  mkdirSync(target, { recursive: true })
  const origin = join(target, 'provenance.json'), provenance = JSON.parse(readFileSync(origin, 'utf8'))
  for (const language of LANGUAGES) {
    const { lines, moments, end } = TIMELINES[language], track = new Float32Array(Math.round(end * RATE))
    const add = (samples: ArrayLike<number>, at: number) => { for (let index = 0, start = Math.round(at * RATE); index < samples.length && start + index < track.length; index++) track[start + index] += samples[index] }
    for (const name of LINE_NAMES as FilmLineName[]) add(samplesOf(lineFile(language, name)), lines[name].at)
    // The shutter of the phone: two short clicks of noise.
    let noise = 7, low = 0
    for (const [at, length, loud] of [[0, .007, 5200], [.075, .011, 3800]] as const) add(Float32Array.from({ length: Math.round(length * 4 * RATE) }, (_, index) => {
      noise = (noise * 16807) % 2147483647
      const white = noise / 1073741823.5 - 1
      low += (white - low) * .35
      return (white - low) * loud * Math.exp(-index / RATE / length)
    }), moments.shot + at)
    const pcm = Buffer.alloc(track.length * 2)
    track.forEach((value, index) => pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(value))), index * 2))
    const file = join(target, `${language}.m4a`)
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-af', 'alimiter=limit=0.89:level=false', '-c:a', 'aac', '-b:a', '56k', '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', file], { input: pcm })
    provenance.sha256[`${language}.m4a`] = createHash('sha256').update(readFileSync(file)).digest('hex')
    console.log(`${language}: ${end.toFixed(1)} seconds, ${Math.round(readFileSync(file).length / 1024)} KB`)
  }
  writeFileSync(origin, `${JSON.stringify(provenance, null, 2)}\n`)
}
