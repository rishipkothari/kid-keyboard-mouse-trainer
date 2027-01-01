// === GAME: LETTER DROPS ===
// Keyboard: single letters drift down on a leaf, a meteor or an apple. Typing a letter catches the
// matching one, wherever it is. Calm and forgiving: level 1 is one slow home-row letter at a time,
// with its key lit on a keyboard map, and nothing there is ever a miss. Levels 2 and 3 bring the whole
// alphabet, two and then three letters at once; a letter left to land, or a wrong key, is a gentle miss.
// A landed letter rests a moment before it fades, and can still be caught while it rests.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Level } from '../shared/useDifficulty'
import { useTheme } from '../themes/ThemeContext'
import { DROP_ART } from '../themes/sprites/stage7/Drops'
import { KeyboardMap } from './stage4/KeyArt'
import { isLetter, pickOther, shakeElement, useGameKeys, useTimeouts } from './stage4/keyboard'
import { keySet } from './stage4/keys'
import './stage4/stage4.css'
import './stage7/stage7.css'
import type { GameProps } from './types'

interface LevelParams {
  /** Fraction of the fall covered per second. */
  speed: number
  /** Letters on screen at once. */
  max: number
  /** Seconds between extra letters. */
  gap: number
  /** An extra letter only joins once every letter on screen has fallen this far (0..1). */
  spacing: number
}

const LEVELS: Record<Level, LevelParams> = {
  1: { speed: 1 / 12, max: 1, gap: 0, spacing: 0 }, // about 12 s top to bottom
  2: { speed: 1 / 10, max: 2, gap: 2.2, spacing: 0.3 }, // about 10 s
  3: { speed: 1 / 9, max: 3, gap: 1.8, spacing: 0.25 }, // about 9 s
}

/** Breather after the sky empties before the next letter. */
const EMPTY_GAP = 0.6
/** How long a landed letter rests (and fades) before it goes. */
const REST = 1.8
const EFFECT_MS = 1000
const LANES = [14, 32, 50, 68, 86]
const SPARKLES = ['#facc15', '#f472b6', '#60a5fa', '#4ade80', '#fb923c']

interface Drop {
  id: number
  letter: string
  /** Horizontal center, % of the width */
  x: number
  /** Progress of the fall, 0 (top) to 1 (landed) */
  y: number
  variant: 0 | 1
  /** Seconds since it landed, or null while falling */
  rested: number | null
}

interface Effect {
  id: number
  letter: string
  variant: 0 | 1
  x: number
  top: number
}

function pickLane(drops: Drop[], level: Level): number {
  if (level === 1 || drops.length === 0) return 30 + Math.random() * 40
  // The lane farthest from the letters still high up, so they never overlap.
  const near = drops.filter((d) => d.y < 0.7)
  const scored = LANES.map((x) => ({ x, d: Math.min(100, ...near.map((w) => Math.abs(w.x - x))) + Math.random() * 6 }))
  scored.sort((a, b) => b.d - a.d)
  return scored[0].x
}

export function LetterDrops({ level, onSuccess, onMiss, paused }: GameProps) {
  const theme = useTheme()
  const { Art, sway } = DROP_ART[theme.name]
  const later = useTimeouts()
  const fieldRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const heightRef = useRef(0)
  const dropsRef = useRef<Drop[]>([])
  const sinceSpawn = useRef(EMPTY_GAP)
  const lastLetter = useRef<string | null>(null)
  const nextId = useRef(1)
  const [, setFrame] = useState(0)
  const [effects, setEffects] = useState<Effect[]>([])
  const [caught, setCaught] = useState(0)
  const [landed, setLanded] = useState(0)
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState(0)

  // Latest props for the animation loop.
  const levelRef = useRef(level)
  const onMissRef = useRef(onMiss)
  useEffect(() => {
    levelRef.current = level
    onMissRef.current = onMiss
  })

  useEffect(() => {
    const el = fieldRef.current
    if (!el) return
    const measure = () => {
      heightRef.current = el.clientHeight
      setBox({ w: el.clientWidth, h: el.clientHeight })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const size = Math.round(Math.min(180, Math.max(100, box.h * 0.3)))
  const sizeRef = useRef(size)
  useEffect(() => {
    sizeRef.current = size
  })
  const topFor = (y: number, h: number, s: number) => Math.max(0, y * (h - s - 6))

  // The animation loop: fall, land, rest, spawn. Stops while paused.
  useEffect(() => {
    if (paused) return
    let raf = 0
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const lvl = levelRef.current
      const params = LEVELS[lvl]
      let drops = dropsRef.current

      for (const d of drops) {
        if (d.rested === null) {
          d.y = Math.min(1, d.y + params.speed * dt)
          if (d.y >= 1) d.rested = 0
        } else {
          d.rested += dt
        }
      }

      const gone = drops.filter((d) => d.rested !== null && d.rested >= REST)
      if (gone.length) {
        drops = drops.filter((d) => !gone.includes(d))
        setLanded((n) => n + gone.length)
        sinceSpawn.current = 0
        // Level 1 never counts a miss: the letter just lands and a new one comes.
        if (lvl > 1) {
          setMisses((m) => m + gone.length)
          onMissRef.current(`The ${gone[0].letter.toUpperCase()} landed. Here comes another.`)
        }
      }

      sinceSpawn.current += dt
      const falling = drops.filter((d) => d.rested === null)
      const n = drops.length
      const spawn =
        n === 0
          ? sinceSpawn.current >= EMPTY_GAP
          : n < params.max && sinceSpawn.current >= params.gap && falling.every((d) => d.y > params.spacing)
      if (spawn && heightRef.current > 0) {
        const taken = drops.map((d) => d.letter)
        const choices = keySet(lvl).filter((k) => isLetter(k) && !taken.includes(k))
        const letter = pickOther(choices, lastLetter.current)
        lastLetter.current = letter
        const variant: 0 | 1 = Math.random() < 0.5 ? 0 : 1
        drops = [...drops, { id: nextId.current++, letter, x: pickLane(drops, lvl), y: 0, variant, rested: null }]
        sinceSpawn.current = 0
      }

      dropsRef.current = drops
      setFrame((f) => (f + 1) % 1_000_000)
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [paused])

  const onKey = useCallback(
    (key: string) => {
      if (!isLetter(key)) return
      const drops = dropsRef.current
      // The lowest drop with this letter (letters on screen are all different anyway).
      let target: Drop | null = null
      for (const d of drops) if (d.letter === key && (!target || d.y > target.y)) target = d
      const field = fieldRef.current
      if (!target) {
        // A wrong key: the letters give a tiny shake. Only a miss after level 1.
        field?.querySelectorAll('[data-shake]').forEach((el) => shakeElement(el))
        setWrong((w) => w + 1)
        if (level > 1) {
          setMisses((m) => m + 1)
          const lowest = drops.reduce<Drop | null>((a, d) => (!a || d.y > a.y ? d : a), null)
          onMiss(`That was ${key.toUpperCase()}.${lowest ? ` Look for ${lowest.letter.toUpperCase()}.` : ''}`)
        }
        return
      }
      const done = target
      // The spot it was caught, for the sparks: the middle of the letter as it is drawn now.
      const el = field?.querySelector(`[data-drop-id="${done.id}"] [data-shake]`)
      const r = el?.getBoundingClientRect()
      dropsRef.current = drops.filter((d) => d !== done)
      const id = nextId.current++
      const fieldH = heightRef.current
      setEffects((list) => [
        ...list,
        { id, letter: done.letter, variant: done.variant, x: done.x, top: topFor(done.y, fieldH, sizeRef.current) + sizeRef.current / 2 },
      ])
      later(() => setEffects((list) => list.filter((e) => e.id !== id)), EFFECT_MS)
      sinceSpawn.current = 0
      setCaught((c) => c + 1)
      onSuccess(r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined)
      setFrame((f) => (f + 1) % 1_000_000)
    },
    [later, level, onMiss, onSuccess],
  )
  useGameKeys(onKey, paused)

  const drops = dropsRef.current
  const lowest = drops.reduce<Drop | null>((lo, d) => (!lo || d.y > lo.y ? d : lo), null)
  const letterStyle: CSSProperties = {
    fontSize: size * 0.54,
    lineHeight: 1,
    color: '#fff',
    WebkitTextStroke: `${Math.max(6, size * 0.06)}px #1f2937`,
    paintOrder: 'stroke fill',
  }

  return (
    <div
      className="relative flex h-full w-full flex-col"
      data-testid="letter-drops"
      data-level={level}
      data-count={drops.length}
      data-caught={caught}
      data-landed={landed}
      data-misses={misses}
      data-wrong={wrong}
    >
      <p className="relative z-10 pt-3 text-center text-2xl font-bold text-(--text) opacity-80 sm:text-3xl" data-testid="drops-prompt">
        {level === 1 && lowest ? `Type ${lowest.letter.toUpperCase()} to catch it!` : 'Type a letter to catch it!'}
      </p>

      <div ref={fieldRef} className="relative flex-1 overflow-hidden">
        {drops.map((d) => (
          <div
            key={d.id}
            className="absolute -translate-x-1/2"
            style={{ left: `${d.x}%`, top: topFor(d.y, box.h, size), width: size, height: size }}
            data-testid="drop"
            data-drop-id={d.id}
            data-letter={d.letter}
            data-state={d.rested === null ? 'falling' : 'landed'}
          >
            <div className={d.rested === null ? 's7-appear h-full w-full' : 's7-land h-full w-full'}>
              <div className={`h-full w-full ${d.rested === null ? (sway ? 's7-sway' : 's7-sway-soft') : ''}`}>
                <div data-shake="" className="relative h-full w-full">
                  <Art theme={theme} size={size} variant={d.variant} />
                  <span
                    className="absolute top-[58%] left-1/2 -translate-x-1/2 -translate-y-1/2 font-extrabold select-none"
                    style={letterStyle}
                  >
                    {d.letter.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {effects.map((fx) => (
          <div key={fx.id} className="pointer-events-none absolute" style={{ left: `${fx.x}%`, top: fx.top }}>
            <div className="s7-pop absolute top-0 left-0" style={{ width: size, height: size }} data-testid="drop-pop">
              <Art theme={theme} size={size} variant={fx.variant} />
              <span className="absolute top-[58%] left-1/2 -translate-x-1/2 -translate-y-1/2 font-extrabold" style={letterStyle}>
                {fx.letter.toUpperCase()}
              </span>
            </div>
            {SPARKLES.map((c, i) => (
              <svg
                key={i}
                className="s7-rise absolute top-0 left-0"
                width="30"
                height="30"
                viewBox="0 0 20 20"
                style={{ '--dx': `${(i - 2) * 38}px`, animationDelay: `${i * 0.05}s` } as CSSProperties}
                aria-hidden="true"
              >
                <path d="M10 18 C2 12 0 8 3 4 C6 1 9 3 10 6 C11 3 14 1 17 4 C20 8 18 12 10 18 Z" fill={c} />
              </svg>
            ))}
          </div>
        ))}
      </div>

      {/* level 1: where the key is */}
      {level === 1 ? (
        <div className="relative z-10 flex justify-center pb-3">
          <KeyboardMap target={lowest?.letter ?? ''} />
        </div>
      ) : (
        <div className="h-4" />
      )}
    </div>
  )
}
