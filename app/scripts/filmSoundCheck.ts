import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { FilmLine } from '../src/components/coachFilm/filmReel'

interface FilmTimes { lines: Readonly<Record<string, FilmLine>>; scenes: readonly number[]; end: number }

/** The voices, the words and the pictures of a film belong together: all of them follow one timeline. */
export function checkFilmSound(film: 'coach-film' | 'quickstart-film', language: 'de' | 'en', { lines, scenes, end }: FilmTimes, spoken: Readonly<Record<string, number>>, open: string) {
  const folder = fileURLToPath(new URL(`../public/media/${film}/`, import.meta.url)), name = `${film}, ${language}`
  const track = readFileSync(`${folder}${language}.m4a`), provenance = JSON.parse(readFileSync(`${folder}provenance.json`, 'utf8')) as { sha256: Record<string, string> }
  const head = track.indexOf('mvhd') + 16, seconds = track.readUInt32BE(head + 4) / track.readUInt32BE(head)
  assert(Math.abs(seconds - end) < .15, `${name}: the track lasts as long as the film (${seconds} and ${end}); run makeCoachFilmSound.ts after a change of the script`)
  assert(track.length <= 500 * 1024, `${name}: not every visitor has a fast line`)
  assert.equal(createHash('sha256').update(track).digest('hex'), provenance.sha256[`${language}.m4a`], `${name}: the origin of this track is recorded`)
  const names = Object.keys(lines)
  assert.deepEqual(Object.keys(spoken), names, `${name}: every line is recorded`)
  names.forEach((line, index) => {
    const said = lines[line].at + spoken[line], next = lines[names[index + 1]]
    assert(said <= (next?.at ?? end), `${name}: nobody interrupts "${line}"`)
    if (next) assert(next.at - said < 1.8, `${name}: no long silence after "${line}"`)
  })
  assert(scenes.every((start, index) => start < (scenes[index + 1] ?? end)), `${name}: the scenes follow each other`)
  assert.equal(Number(/\d+/u.exec(open)![0]), Math.round(end / 10) * 10, `${name}: the button names the true length`)
}
