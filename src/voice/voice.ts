// === VOICE: PLAYBACK ===
// Plays lines of prompt clips (src/voice/clips, or a recording in src/voice/recorded) through the app's
// one AudioContext. One line at a time, in three ranks:
//   echo         what the child just typed ("A")                  cuts off everything
//   comment      what just happened ("The owl woke up")           waits for an echo
//   instruction  what to do ("Find the owl")                      waits for both
// A line cuts off any line of its own rank or a later one, so speech never falls behind play.
import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { audioOutput, duckSounds } from '../audio/useAudio'
import type { PromptKey } from './prompts'

const clipFiles = import.meta.glob<string>('./clips/*.mp3', { eager: true, query: '?url', import: 'default' })
const recordedFiles = import.meta.glob<string>('./recorded/*.{mp3,m4a,aac,wav}', { eager: true, query: '?url', import: 'default' })

const nameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.'))
/** URL per prompt key. Recordings come last, so they win. */
const URLS: Record<string, string> = Object.fromEntries(
  [...Object.entries(clipFiles), ...Object.entries(recordedFiles)].map(([path, url]) => [nameOf(path), url]),
)

/** Silence between the clips of one line. */
const GAP_S = 0.06
/** Say the instruction again after this long with no mouse or keyboard activity. */
const IDLE_MS = 10_000

const RANK = { echo: 0, comment: 1, instruction: 2 } as const
type Kind = keyof typeof RANK

interface Line {
  kind: Kind
  keys: readonly PromptKey[]
  /** Seconds to wait first, so a chime is heard before the words */
  lead: number
}

interface Snapshot {
  on: boolean
  /** There is an instruction to say again */
  canRepeat: boolean
}

let snapshot: Snapshot = { on: true, canRepeat: false }
const listeners = new Set<() => void>()
function update(change: Partial<Snapshot>): void {
  const next = { ...snapshot, ...change }
  if (next.on === snapshot.on && next.canRepeat === snapshot.canRepeat) return
  snapshot = next
  listeners.forEach((l) => l())
}

const buffers = new Map<string, Promise<AudioBuffer | null>>()
let instruction: readonly PromptKey[] | null = null
let playing: Line | null = null
let waiting: Line[] = []
let sources: AudioBufferSourceNode[] = []
/** Changes whenever the line that is playing ends or is cut off. */
let turn = 0

function load(key: PromptKey): Promise<AudioBuffer | null> {
  const url = URLS[key]
  const audio = audioOutput()
  if (!url || !audio) {
    if (!url) console.warn('[voice] no clip for', key)
    return Promise.resolve(null)
  }
  let buffer = buffers.get(key)
  if (!buffer) {
    buffer = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(`${res.status} ${url}`))))
      .then((data) => audio.decodeAudioData(data))
      .catch((error: unknown) => {
        console.warn('[voice] could not load', key, error)
        buffers.delete(key) // try again next time
        return null
      })
    buffers.set(key, buffer)
  }
  return buffer
}

function cutOff(): void {
  turn += 1
  playing = null
  for (const s of sources) {
    s.onended = null
    s.stop()
  }
  sources = []
}

function next(): void {
  const line = waiting.shift()
  if (line) void play(line)
  else duckSounds(false)
}

async function play(line: Line): Promise<void> {
  playing = line
  const mine = ++turn
  const audio = audioOutput()
  const clips = await Promise.all(line.keys.map(load))
  if (mine !== turn) return // cut off while loading
  const ready = clips.filter((c) => c !== null)
  if (!audio || ready.length < clips.length) {
    playing = null
    next()
    return
  }
  duckSounds(true, line.lead)
  let at = audio.currentTime + 0.02 + line.lead
  for (const clip of ready) {
    const source = audio.createBufferSource()
    source.buffer = clip
    source.connect(audio.destination)
    source.start(at)
    at += clip.duration + GAP_S
    sources.push(source)
  }
  sources[sources.length - 1].onended = () => {
    playing = null
    sources = []
    next()
  }
  document.documentElement.dataset.voice = line.keys.join(' ') // for the browser tests
}

function say(line: Line): void {
  if (!snapshot.on || line.keys.length === 0) return
  const rank = RANK[line.kind]
  waiting = waiting.filter((w) => RANK[w.kind] < rank)
  if (playing && RANK[playing.kind] >= rank) cutOff()
  waiting.push(line)
  if (!playing) next()
}

export const voice = {
  /** Names what the child just typed, right away. */
  echo(...keys: PromptKey[]): void {
    say({ kind: 'echo', keys, lead: 0 })
  },
  /** Says what just happened. */
  comment(keys: readonly PromptKey[], lead = 0.4): void {
    say({ kind: 'comment', keys, lead })
  },
  /** Like comment, but lets a comment already being said finish: repeated wrong keys don't stutter. */
  commentIfQuiet(keys: readonly PromptKey[]): void {
    if (playing?.kind !== 'comment') this.comment(keys, 0.25)
  },
  /** Says the current instruction again. */
  repeat(): void {
    if (!instruction) return
    this.stop()
    say({ kind: 'instruction', keys: instruction, lead: 0 })
  },
  stop(): void {
    waiting = []
    cutOff()
    duckSounds(false)
  },
  /** Stops an instruction, but lets an echo or comment finish. */
  stopInstruction(): void {
    waiting = waiting.filter((w) => w.kind !== 'instruction')
    if (playing?.kind === 'instruction') {
      cutOff()
      next()
    }
  },
  /** Leaving a game: silence, and nothing to repeat. */
  reset(): void {
    this.stop()
    instruction = null
    update({ canRepeat: false })
  },
  toggle(): void {
    this.stop()
    update({ on: !snapshot.on })
  },
}

export function useVoiceState(): Snapshot {
  return useSyncExternalStore(
    useCallback((l: () => void) => {
      listeners.add(l)
      return () => listeners.delete(l)
    }, []),
    () => snapshot,
  )
}

/**
 * The game's current instruction. Said whenever `step` or the words change and when play resumes, and once
 * more after a quiet spell. `preload` lists other clips the game will want quickly.
 */
export function useInstruction(keys: readonly PromptKey[], step: string | number, paused: boolean, preload: readonly PromptKey[] = []): void {
  const line = keys.join(' ')
  const extra = preload.join(',')

  useEffect(() => {
    if (extra) for (const key of extra.split(',')) void load(key as PromptKey)
  }, [extra])

  useEffect(() => {
    if (paused) return
    const current = line.split(' ') as PromptKey[]
    instruction = current
    update({ canRepeat: true })
    say({ kind: 'instruction', keys: current, lead: 0.15 })

    let timer = 0
    const wait = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        quiet.forEach((e) => window.removeEventListener(e, wait))
        voice.repeat()
      }, IDLE_MS)
    }
    const quiet = ['pointermove', 'pointerdown', 'keydown', 'wheel'] as const
    quiet.forEach((e) => window.addEventListener(e, wait, { passive: true }))
    wait()
    return () => {
      window.clearTimeout(timer)
      quiet.forEach((e) => window.removeEventListener(e, wait))
      voice.stopInstruction()
    }
  }, [line, step, paused])
}
