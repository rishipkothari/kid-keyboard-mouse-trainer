// === AUDIO ===
// All sounds are synthesized with OscillatorNode + GainNode. No audio files.
// One shared AudioContext, created lazily on the first sound or user interaction
// (never at module load), to satisfy browser autoplay rules.

let ctx: AudioContext | null = null
let master: GainNode | null = null

type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext }

function getContext(): { c: AudioContext; out: GainNode } | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return master ? { c: ctx, out: master } : null
}

/** Call from a click or keydown handler so later sounds (e.g. on hover) can play. */
export function unlockAudio(): void {
  getContext()
}

interface NoteOptions {
  type?: OscillatorType
  gain?: number
  slideTo?: number
}

function note(freq: number, delay: number, duration: number, opts: NoteOptions = {}): void {
  const audio = getContext()
  if (!audio) return
  const { c, out } = audio
  const { type = 'sine', gain = 0.25, slideTo } = opts
  const start = c.currentTime + delay
  const end = start + duration

  const osc = c.createOscillator()
  const env = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, end)

  // Soft attack and release so nothing clicks or startles.
  env.gain.setValueAtTime(0.0001, start)
  env.gain.exponentialRampToValueAtTime(gain, start + 0.02)
  env.gain.exponentialRampToValueAtTime(0.0001, end)

  osc.connect(env).connect(out)
  osc.start(start)
  osc.stop(end + 0.05)
}

// Note frequencies (Hz)
const C5 = 523.25
const E5 = 659.25
const G5 = 783.99
const C6 = 1046.5
const G4 = 392.0
const E6 = 1318.51
const G6 = 1567.98

function shimmer(delay: number, count: number): void {
  for (let i = 0; i < count; i++) {
    note(1800 + Math.random() * 1400, delay + i * 0.05, 0.18, { gain: 0.05 })
  }
}

export const sounds = {
  /** Soft rising tone: cursor touches or approaches a target. */
  hover(): void {
    note(440, 0, 0.15, { slideTo: 660, gain: 0.08 })
  },
  /** Bright major arpeggio. */
  success(): void {
    ;[C5, E5, G5, C6].forEach((f, i) => note(f, i * 0.07, 0.3, { type: 'triangle', gain: 0.22 }))
    note(C6, 0.28, 0.35, { type: 'triangle', gain: 0.12, slideTo: E6 })
    shimmer(0.3, 5)
  },
  /** Gentle low "boop", never punishing. */
  miss(): void {
    note(260, 0, 0.28, { slideTo: 180, gain: 0.18 })
  },
  /** Fanfare: three ascending notes plus a shimmer. */
  levelUp(): void {
    ;[G4, C5, E5].forEach((f, i) => note(f, i * 0.14, 0.22, { type: 'square', gain: 0.08 }))
    note(G5, 0.42, 0.6, { type: 'triangle', gain: 0.22 })
    shimmer(0.45, 8)
  },
  /** Quick bright pop for a bubble. */
  pop(): void {
    note(700 + Math.random() * 300, 0, 0.09, { slideTo: 1600, gain: 0.18, type: 'triangle' })
    shimmer(0.04, 2)
  },
  /** A present opening: a whoosh up and a sparkle. */
  unwrap(): void {
    note(300, 0, 0.35, { slideTo: 1200, gain: 0.12 })
    shimmer(0.3, 10)
  },
  /** A soft tick for each rung climbed, a little higher as the climber goes up. */
  rung(step: number): void {
    const f = 520 * Math.pow(2, Math.min(step, 16) / 16)
    note(f, 0, 0.09, { type: 'triangle', gain: 0.12, slideTo: f * 1.15 })
  },
  /** A small downward slide: slipping down one rung. */
  slip(): void {
    note(480, 0, 0.16, { slideTo: 330, gain: 0.07 })
  },
  /** A long "wheee" sliding back down to the ground. */
  whee(): void {
    note(1000, 0, 0.7, { slideTo: 320, gain: 0.07, type: 'triangle' })
  },
  /** Full celebratory sequence for finishing a round. */
  complete(): void {
    const run = [C5, E5, G5, C6, E6, G6]
    run.forEach((f, i) => note(f, i * 0.09, 0.25, { type: 'triangle', gain: 0.2 }))
    ;[C5, E5, G5, C6].forEach((f) => note(f, 0.65, 1.1, { type: 'triangle', gain: 0.12 }))
    shimmer(0.7, 12)
  },
  /** A happy low "nom nom" from the bear. */
  bearMunch(): void {
    note(220, 0, 0.12, { type: 'triangle', gain: 0.16, slideTo: 170 })
    note(240, 0.15, 0.14, { type: 'triangle', gain: 0.16, slideTo: 180 })
    note(330, 0.32, 0.18, { type: 'triangle', gain: 0.1, slideTo: 440 })
  },
  /** A wobbly "bloop-bleep" from the alien. */
  alienMunch(): void {
    note(500, 0, 0.12, { gain: 0.12, slideTo: 1100 })
    note(900, 0.13, 0.12, { gain: 0.12, slideTo: 500 })
    note(700, 0.27, 0.2, { gain: 0.1, slideTo: 1500 })
  },
  /** A soft happy "oink oink" from the pig. */
  pigOink(): void {
    note(330, 0, 0.13, { type: 'square', gain: 0.05, slideTo: 440 })
    note(440, 0.13, 0.08, { type: 'square', gain: 0.04, slideTo: 300 })
    note(350, 0.3, 0.13, { type: 'square', gain: 0.05, slideTo: 470 })
    note(470, 0.43, 0.08, { type: 'square', gain: 0.04, slideTo: 320 })
  },
} as const

export type Sounds = typeof sounds

/** The app's single audio hook. Every game uses the same shared context. */
export function useAudio(): Sounds {
  return sounds
}
