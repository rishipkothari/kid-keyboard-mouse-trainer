// === AUDIO ===
// All sounds are synthesized with OscillatorNode + GainNode. The only audio files are the voice's clips (src/voice),
// which share this AudioContext.
// One shared AudioContext, created lazily on the first sound or user interaction
// (never at module load), to satisfy browser autoplay rules.

let ctx: AudioContext | null = null
let master: GainNode | null = null
const VOLUME = 0.5
/** Sounds drop to this while the voice speaks. */
const DUCKED = 0.18

type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext }

function getContext(): { c: AudioContext; out: GainNode } | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
    master = ctx.createGain()
    master.gain.value = VOLUME
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return master ? { c: ctx, out: master } : null
}

/** Call from a click or keydown handler so later sounds (e.g. on hover) can play. */
export function unlockAudio(): void {
  getContext()
}

/** The shared context, for the voice. */
export function audioOutput(): AudioContext | null {
  return getContext()?.c ?? null
}

/** Turns the synthesized sounds down (after `delay` seconds) while the voice speaks, and back up after. */
export function duckSounds(down: boolean, delay = 0): void {
  if (!ctx || !master) return
  const at = ctx.currentTime + delay
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(down ? DUCKED : VOLUME, at, 0.05)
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

interface VoiceOptions {
  type?: OscillatorType
  gain?: number
  /** Pitch path: [seconds from the start, Hz], ramped linearly between points */
  pitch: [number, number][]
  /** Vibrato: rate (Hz) and depth (Hz) */
  vibrato?: [number, number]
  /** Soften buzzy waves: a lowpass (or bandpass, for a nasal sound) at this frequency */
  filter?: { type: BiquadFilterType; freq: number; q?: number }
}

/** A sung or spoken-like sound: one oscillator following a pitch path, with optional vibrato and filter. */
function voice(delay: number, duration: number, opts: VoiceOptions): void {
  const audio = getContext()
  if (!audio) return
  const { c, out } = audio
  const { type = 'sine', gain = 0.2, pitch, vibrato, filter } = opts
  const start = c.currentTime + delay
  const end = start + duration

  const osc = c.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(pitch[0][1], start)
  for (const [t, f] of pitch.slice(1)) osc.frequency.linearRampToValueAtTime(f, start + t)

  const env = c.createGain()
  env.gain.setValueAtTime(0.0001, start)
  env.gain.exponentialRampToValueAtTime(gain, start + Math.min(0.04, duration / 4))
  env.gain.setValueAtTime(gain, Math.max(start + 0.04, end - duration * 0.3))
  env.gain.exponentialRampToValueAtTime(0.0001, end)

  let last: AudioNode = osc
  if (filter) {
    const f = c.createBiquadFilter()
    f.type = filter.type
    f.frequency.value = filter.freq
    f.Q.value = filter.q ?? 1
    last.connect(f)
    last = f
  }
  last.connect(env).connect(out)

  if (vibrato) {
    const lfo = c.createOscillator()
    const depth = c.createGain()
    lfo.frequency.value = vibrato[0]
    depth.gain.value = vibrato[1]
    lfo.connect(depth).connect(osc.frequency)
    lfo.start(start)
    lfo.stop(end + 0.05)
  }
  osc.start(start)
  osc.stop(end + 0.05)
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
  /** A sung-sounding counting note: one per object counted, stepping up a major scale. */
  count(step: number): void {
    const scale = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16]
    const f = 392 * Math.pow(2, scale[Math.min(Math.max(step, 0), scale.length - 1)] / 12)
    note(f, 0, 0.22, { type: 'triangle', gain: 0.2, slideTo: f * 1.04 })
    note(f * 2, 0, 0.12, { gain: 0.04 })
  },
  /** A short wooden click: a digit dropping into its tile. */
  click(): void {
    note(1400, 0, 0.05, { type: 'square', gain: 0.05, slideTo: 900 })
    note(700, 0.01, 0.06, { type: 'triangle', gain: 0.1 })
  },
  /** A small downward slide: slipping down one rung. */
  slip(): void {
    note(480, 0, 0.16, { slideTo: 330, gain: 0.07 })
  },
  /** A long "wheee" sliding back down to the ground. */
  whee(): void {
    note(1000, 0, 0.7, { slideTo: 320, gain: 0.07, type: 'triangle' })
  },
  /** A soft little step: one hop on the arrow-key board. */
  step(): void {
    note(380 + Math.random() * 60, 0, 0.09, { type: 'triangle', gain: 0.09, slideTo: 520 })
  },
  /** A tiny soft bonk: bumping an edge or an obstacle. Not a mistake. */
  bonk(): void {
    note(220, 0, 0.12, { slideTo: 170, gain: 0.08 })
  },
  /** A soft tick as a highlight moves to the next item. */
  tick(): void {
    note(1100, 0, 0.05, { type: 'triangle', gain: 0.06 })
  },
  /** A gentle two-note "uh-uh": not that one. */
  nope(): void {
    note(420, 0, 0.12, { type: 'triangle', gain: 0.08 })
    note(350, 0.14, 0.16, { type: 'triangle', gain: 0.08 })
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
  /** A frog's "rib-bit": two creaky croaks. */
  ribbit(): void {
    const croak = { type: 'sawtooth' as const, gain: 0.16, vibrato: [32, 45] as [number, number], filter: { type: 'lowpass' as const, freq: 1100 } }
    voice(0, 0.13, { ...croak, pitch: [[0, 300], [0.13, 250]] })
    voice(0.17, 0.17, { ...croak, pitch: [[0, 360], [0.17, 270]] })
  },
  /** A pig's "oink oink": quick, high, nasal slides. */
  oink(): void {
    const grunt = { type: 'square' as const, gain: 0.12, filter: { type: 'bandpass' as const, freq: 1100, q: 2.5 } }
    voice(0, 0.16, { ...grunt, pitch: [[0, 420], [0.06, 640], [0.16, 380]] })
    voice(0.2, 0.2, { ...grunt, pitch: [[0, 460], [0.07, 720], [0.2, 400]] })
  },
  /** A cow's long, low "moo". */
  moo(): void {
    voice(0, 1.0, {
      type: 'sawtooth',
      gain: 0.22,
      pitch: [[0, 165], [0.18, 185], [1.0, 120]],
      vibrato: [5, 4],
      filter: { type: 'lowpass', freq: 800 },
    })
  },
  /** A sheep's wobbly "baa". */
  baa(): void {
    voice(0, 0.6, {
      type: 'sawtooth',
      gain: 0.16,
      pitch: [[0, 330], [0.1, 310], [0.6, 280]],
      vibrato: [8, 18],
      filter: { type: 'lowpass', freq: 1500 },
    })
  },
  /** A chick's "peep peep": short, high chirps. */
  peep(): void {
    ;[0, 0.14, 0.28].forEach((d, i) => voice(d, 0.09, { type: 'triangle', gain: 0.12, pitch: [[0, 2300 + i * 150], [0.09, 3100 + i * 150]] }))
  },
  /** A planet's springy wobble. */
  wobble(): void {
    voice(0, 0.45, { type: 'sine', gain: 0.18, pitch: [[0, 260], [0.45, 520]], vibrato: [11, 40] })
  },
  /** A UFO's warbly beam. */
  beam(): void {
    voice(0, 0.55, { type: 'sine', gain: 0.14, pitch: [[0, 1100], [0.55, 500]], vibrato: [16, 90] })
  },
  /** A leaf's twirl: a soft whoosh up and a sparkle. */
  twirl(): void {
    voice(0, 0.35, { type: 'triangle', gain: 0.12, pitch: [[0, 500], [0.35, 1300]] })
    shimmer(0.2, 4)
  },
} as const

export type Sounds = typeof sounds

/** The app's single audio hook. Every game uses the same shared context. */
export function useAudio(): Sounds {
  return sounds
}
