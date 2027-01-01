// === GAME 8: FALLING STARS ===
// Keyboard tier 3: words drift down; type each one before it lands and it bursts into a star.
// The word being typed is picked for the child: the lowest word whose next letter matches.
// Keys that match no word do nothing (no miss for typos); only a landed word is a miss.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Sprite } from '../themes/sprites/Sprite'
import type { Level } from '../shared/useDifficulty'
import { isLetter, useGameKeys, useTimeouts } from './stage4/keyboard'
import { FALLING_WORDS, WordBag } from './stage4/words'
import './stage4/stage4.css'
import type { GameProps } from './types'

interface LevelParams {
  /** Fraction of the fall covered per second (constant speed). */
  speed: number
  /** Keep at least this many words falling (after a short gap). */
  min: number
  /** Never more than this many at once. */
  max: number
  /** Seconds between extra words. */
  gap: number
  /** An extra word only joins once every word on screen has fallen this far (0..1). */
  spacing: number
}

const LEVELS: Record<Level, LevelParams> = {
  1: { speed: 0.06, min: 1, max: 1, gap: 0, spacing: 0 }, // about 17 s top to bottom
  2: { speed: 0.085, min: 1, max: 2, gap: 3.5, spacing: 0.4 }, // about 12 s
  3: { speed: 0.12, min: 2, max: 3, gap: 2.4, spacing: 0.3 }, // about 8 s
}

/** Breather after the screen empties (a word caught or landed) before the next appears. */
const EMPTY_GAP = 0.7
/** Height kept for a falling word (star + word pill), and for the ground strip. */
const WORD_H = 130
const GROUND_H = 64
const EFFECT_MS = 1100
const LANES = [18, 40, 62, 84]
const SPARK_COLORS = ['#facc15', '#fde68a', '#f472b6', '#60a5fa', '#4ade80', '#fb923c']

interface Falling {
  id: number
  word: string
  typed: number
  /** Horizontal center, % of the width */
  x: number
  /** Progress of the fall, 0 (top) to 1 (landed) */
  y: number
}

interface Effect {
  id: number
  kind: 'star' | 'poof'
  word: string
  x: number
  top: number
}

function pickLane(words: Falling[], level: Level): number {
  if (level === 1 || words.length === 0) return 30 + Math.random() * 40
  // The lane farthest from words still high on screen, so words don't overlap.
  const near = words.filter((w) => w.y < 0.6)
  const scored = LANES.map((x) => ({ x, d: Math.min(100, ...near.map((w) => Math.abs(w.x - x))) + Math.random() * 6 }))
  scored.sort((a, b) => b.d - a.d)
  return scored[0].x
}

export function FallingStars({ level, onSuccess, onMiss, paused }: GameProps) {
  const later = useTimeouts()
  const areaRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)
  const heightRef = useRef(0)
  const wordsRef = useRef<Falling[]>([])
  const sinceSpawn = useRef(EMPTY_GAP)
  const nextId = useRef(1)
  const [bag] = useState(() => new WordBag(FALLING_WORDS))
  const [, setFrame] = useState(0)
  const [effects, setEffects] = useState<Effect[]>([])
  const [caught, setCaught] = useState(0)
  const [landed, setLanded] = useState(0)

  // Latest props for the animation loop.
  const levelRef = useRef(level)
  const onMissRef = useRef(onMiss)
  useEffect(() => {
    levelRef.current = level
    onMissRef.current = onMiss
  })

  // Measure the play area, not the window.
  useEffect(() => {
    const el = areaRef.current
    if (!el) return
    const measure = () => {
      heightRef.current = el.clientHeight
      setHeight(el.clientHeight)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const topFor = (y: number, h: number) => Math.max(0, y * (h - GROUND_H - WORD_H))

  const addEffect = useCallback(
    (fx: Omit<Effect, 'id'>) => {
      const id = nextId.current++
      setEffects((list) => [...list, { ...fx, id }])
      later(() => setEffects((list) => list.filter((e) => e.id !== id)), EFFECT_MS)
    },
    [later],
  )

  // The animation loop: fall, land, spawn. Stops while paused.
  useEffect(() => {
    if (paused) return
    let raf = 0
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const lvl = levelRef.current
      const params = LEVELS[lvl]
      let words = wordsRef.current

      for (const w of words) w.y += params.speed * dt

      const down = words.filter((w) => w.y >= 1)
      if (down.length) {
        words = words.filter((w) => w.y < 1)
        for (const w of down) {
          addEffect({ kind: 'poof', word: w.word, x: w.x, top: topFor(1, heightRef.current) })
          onMissRef.current('The word landed. Here comes another.')
        }
        setLanded((n) => n + down.length)
        sinceSpawn.current = 0
      }

      sinceSpawn.current += dt
      const n = words.length
      const spawn =
        n === 0
          ? sinceSpawn.current >= EMPTY_GAP
          : n < params.max &&
            sinceSpawn.current >= (n < params.min ? params.gap * 0.4 : params.gap) &&
            words.every((w) => w.y > params.spacing)
      if (spawn && heightRef.current > 0) {
        const busy = new Set(words.map((w) => w.word[w.typed]))
        const word = bag.next(lvl, null, (cand) => !busy.has(cand[0]) && !words.some((w) => w.word === cand))
        words = [...words, { id: nextId.current++, word, typed: 0, x: pickLane(words, lvl), y: 0 }]
        sinceSpawn.current = 0
      }

      wordsRef.current = words
      setFrame((f) => (f + 1) % 1_000_000)
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [addEffect, bag, paused])

  const onKey = useCallback(
    (key: string) => {
      if (!isLetter(key)) return
      const words = wordsRef.current
      let target: Falling | null = null
      for (const w of words) {
        if (w.word[w.typed] === key && (!target || w.y > target.y)) target = w
      }
      if (!target) return // a typo: nothing happens
      target.typed += 1
      if (target.typed === target.word.length) {
        const done = target
        wordsRef.current = words.filter((w) => w !== done)
        addEffect({ kind: 'star', word: done.word, x: done.x, top: topFor(done.y, heightRef.current) })
        sinceSpawn.current = 0
        setCaught((c) => c + 1)
        const r = areaRef.current?.getBoundingClientRect()
        onSuccess(r ? { x: r.left + (done.x / 100) * r.width, y: r.top + topFor(done.y, heightRef.current) + WORD_H / 2 } : undefined)
      }
      setFrame((f) => (f + 1) % 1_000_000)
    },
    [addEffect, onSuccess],
  )
  useGameKeys(onKey, paused)

  const words = wordsRef.current
  // The word the next key most likely goes to: the lowest one.
  const lowest = words.reduce<Falling | null>((lo, w) => (!lo || w.y > lo.y ? w : lo), null)

  return (
    <div
      ref={areaRef}
      className="relative h-full w-full overflow-hidden"
      data-testid="falling-stars"
      data-caught={caught}
      data-landed={landed}
      data-count={words.length}
    >
      {/* faint twinkles in the sky */}
      {[8, 23, 47, 66, 79, 91].map((x, i) => (
        <span
          key={x}
          className="animate-glow pointer-events-none absolute rounded-full bg-(--text)"
          style={{ left: `${x}%`, top: `${12 + ((i * 37) % 60)}%`, width: 6, height: 6, opacity: 0.25, animationDelay: `${i * 0.3}s` }}
        />
      ))}

      {words.map((w) => {
        const active = w === lowest
        return (
          <div
            key={w.id}
            className="absolute flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${w.x}%`, top: topFor(w.y, height), height: WORD_H }}
            data-testid="falling-word"
            data-word={w.word}
            data-typed={w.typed}
          >
            <Sprite name="star" size={64} animated />
            <div
              className={`mt-1 flex gap-1 rounded-2xl bg-(--surface) px-3 py-1.5 text-[clamp(2rem,6vh,3.2rem)] leading-none font-extrabold text-(--text) shadow-xl ${
                active ? 'ring-4 ring-(--accent)' : 'opacity-90'
              }`}
            >
              {w.word.split('').map((ch, i) => {
                const typed = i < w.typed
                const next = active && i === w.typed
                return (
                  <span
                    key={i}
                    className={`inline-block min-w-[0.8em] rounded-lg px-0.5 text-center ${
                      typed ? 's4-fill bg-(--accent) text-(--accent-text)' : next ? 'underline decoration-(--accent) decoration-[6px] underline-offset-[6px]' : ''
                    }`}
                  >
                    {ch.toUpperCase()}
                  </span>
                )
              })}
            </div>
          </div>
        )
      })}

      {effects.map((fx) =>
        fx.kind === 'star' ? (
          <div key={fx.id} className="pointer-events-none absolute" style={{ left: `${fx.x}%`, top: fx.top + WORD_H / 2 }}>
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2
              return (
                <span
                  key={i}
                  className="s4-spark absolute top-0 left-0 block rounded-full"
                  style={
                    {
                      width: 12,
                      height: 12,
                      background: SPARK_COLORS[i % SPARK_COLORS.length],
                      '--tx': `${Math.cos(a) * 110}px`,
                      '--ty': `${Math.sin(a) * 110}px`,
                    } as CSSProperties
                  }
                />
              )
            })}
            <div className="s4-star-burst absolute top-0 left-0" data-testid="star-burst">
              <Sprite name="star" size={140} />
            </div>
          </div>
        ) : (
          <div
            key={fx.id}
            className="s4-poof pointer-events-none absolute rounded-2xl bg-(--surface) px-3 py-1.5 text-[clamp(2rem,6vh,3.2rem)] leading-none font-extrabold text-(--text)"
            style={{ left: `${fx.x}%`, top: fx.top + WORD_H - 60 }}
          >
            {fx.word.toUpperCase()}
          </div>
        ),
      )}

      {/* the ground */}
      <div
        className="absolute inset-x-0 bottom-0 flex items-center justify-center rounded-t-[50%_40%] bg-(--surface) text-xl font-bold text-(--text)/70 shadow-[0_-6px_20px_rgba(0,0,0,0.15)]"
        style={{ height: GROUND_H }}
      >
        Type each word before it lands!
      </div>
    </div>
  )
}
