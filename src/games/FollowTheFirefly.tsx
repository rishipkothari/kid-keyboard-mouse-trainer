// === GAMES 1 AND 2: TOUCH THE FIREFLY (still) and FOLLOW THE FIREFLY (moving) ===
// Mouse Tier 1, cursor awareness: rest the cursor on the glowing friend. No clicking.
// A catch needs the cursor inside the friend's circle for a short hold, so zooming past doesn't count.
// A ring around the friend fills while the cursor stays on it and drains when it leaves.
// Touch the Firefly: the friend sits still. Follow the Firefly: it floats along gentle bezier arcs.
// In both, levels shrink the circle and lengthen the hold. After a catch it dashes somewhere new.
import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { useAudio } from '../audio/useAudio'
import type { Level } from '../shared/useDifficulty'
import { useTheme } from '../themes/ThemeContext'
import type { ThemeName } from '../themes/themes'
import { Sprite } from '../themes/sprites/Sprite'
import { dashAway, distance, nextFlight, positionOn, randomPoint, type Bounds, type Flight, type Pt } from './stage2/fireflyPath'
import { useElementSize, useFrameLoop, useLatest, useTimeouts } from './stage2/hooks'
import './stage2/stage2.css'
import type { GameProps } from './types'

interface LevelParams {
  /** How close the cursor must be to count as on the friend (distance from its center, px). */
  radius: number
  /** How long the cursor must stay on it to catch it (s). */
  hold: number
  /** Drawn size of the friend (px). */
  sprite: number
}

const STILL: Record<Level, LevelParams> = {
  1: { radius: 90, hold: 0.5, sprite: 130 },
  2: { radius: 65, hold: 0.9, sprite: 105 },
  3: { radius: 45, hold: 1.3, sprite: 80 },
}
const MOVING: Record<Level, LevelParams> = {
  1: { radius: 95, hold: 0.6, sprite: 130 },
  2: { radius: 75, hold: 1.0, sprite: 110 },
  3: { radius: 60, hold: 1.5, sprite: 90 },
}
/** Floating speed in the moving game, px per second (the same at every level). */
const FLY_SPEED = 60
/** The ring drains this many times faster than it fills when the cursor leaves. */
const DRAIN_RATE = 2
/** After a catch: how long it glows, and how long before it can be caught again (s). */
const LIT_MS = 600
const DASH_SECONDS = 0.7
const COOLDOWN_SECONDS = 1
/** Play the soft "getting close" tone within this many px beyond the circle, at most this often. */
const NEAR_EXTRA = 90
const HOVER_GAP_SECONDS = 0.9

const FRIEND: Record<ThemeName, string> = { forest: 'firefly', space: 'comet', farm: 'butterfly' }

function boundsFor(width: number, height: number, sprite: number): Bounds {
  const pad = sprite / 2 + 24
  return {
    minX: pad,
    maxX: Math.max(pad, width - pad),
    // Leave room for the hint at the top and the messages at the bottom.
    minY: Math.min(height / 2, pad + 40),
    maxY: Math.max(height / 2, height - pad - 30),
  }
}

function FireflyGame({ level, onSuccess, paused, moving }: GameProps & { moving: boolean }) {
  const audio = useAudio()
  const theme = useTheme()
  const [boxRef, size] = useElementSize<HTMLDivElement>()
  const flierRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<SVGCircleElement>(null)
  const { later } = useTimeouts()
  const [lit, setLit] = useState(false)
  const [caught, setCaught] = useState(0)

  const params = moving ? MOVING : STILL
  const latest = useLatest({ level, onSuccess, size, params })
  /** The current flight; null while the friend sits still. */
  const flight = useRef<Flight | null>(null)
  const heading = useRef<Pt>({ x: 1, y: 0 })
  const pos = useRef<Pt | null>(null)
  const cursor = useRef<Pt | null>(null)
  const clock = useRef(0)
  const catchableAt = useRef(0)
  const lastHover = useRef(-10)
  /** Seconds the cursor has held on the friend (drains when it leaves). */
  const held = useRef(0)
  const wasOn = useRef(false)

  const { radius, sprite: spriteSize } = params[level]
  const ringBox = radius * 2 + 16
  const ringR = radius + 2
  const circumference = 2 * Math.PI * ringR

  useFrameLoop((dt) => {
    const { level, onSuccess, size, params } = latest.current
    if (size.width === 0 || size.height === 0) return
    const { radius, hold, sprite } = params[level]
    clock.current += dt
    const bounds = boundsFor(size.width, size.height, sprite)

    // Fly, or sit still.
    if (!pos.current) pos.current = randomPoint(bounds)
    if (!flight.current && moving) flight.current = nextFlight(FLY_SPEED, pos.current, { heading: heading.current }, bounds)
    if (flight.current) {
      const seg = flight.current.segment
      seg.elapsed += dt
      pos.current = positionOn(seg)
      if (seg.elapsed >= seg.duration) {
        heading.current = flight.current.heading
        flight.current = moving ? nextFlight(FLY_SPEED, seg.p3, flight.current, bounds) : null
      }
    }

    // Hold check, whether the cursor moved onto the friend or the friend flew under the cursor.
    const c = cursor.current
    const catchable = clock.current >= catchableAt.current
    const d = c ? distance(c, pos.current) : Infinity
    const on = catchable && d <= radius
    if (on) {
      if (!wasOn.current) audio.hover()
      held.current += dt
    } else {
      held.current = Math.max(0, held.current - dt * DRAIN_RATE)
      if (catchable && d <= radius + NEAR_EXTRA && clock.current - lastHover.current > HOVER_GAP_SECONDS) {
        lastHover.current = clock.current
        audio.hover()
      }
    }
    wasOn.current = on

    if (on && held.current >= hold) {
      held.current = 0
      wasOn.current = false
      catchableAt.current = clock.current + COOLDOWN_SECONDS
      flight.current = dashAway(pos.current, c, bounds, DASH_SECONDS)
      setLit(true)
      setCaught((n) => n + 1)
      later(() => setLit(false), LIT_MS)
      // Burst on the friend where it was caught (before it dashes away).
      const box = boxRef.current?.getBoundingClientRect()
      onSuccess(box ? { x: box.left + pos.current.x, y: box.top + pos.current.y } : undefined)
    }

    const el = flierRef.current
    if (el) {
      const { x, y } = pos.current
      el.style.transform = `translate(${x}px, ${y}px)`
      el.dataset.x = String(Math.round(x))
      el.dataset.y = String(Math.round(y))
      el.dataset.holding = String(on)
    }
    const ring = ringRef.current
    if (ring) {
      const fill = Math.min(1, held.current / hold)
      ring.style.strokeDashoffset = String(circumference * (1 - fill))
    }
  }, !paused)

  const track = (e: PointerEvent<HTMLDivElement>) => {
    if (paused) return
    const rect = e.currentTarget.getBoundingClientRect()
    cursor.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  // Faint background twinkles, fixed for the life of the round.
  const twinkles = useMemo(
    () =>
      Array.from({ length: 18 }, () => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 3 + Math.random() * 5,
        delay: Math.random() * 3,
      })),
    [],
  )

  const friend = FRIEND[theme.name]
  return (
    <div
      ref={boxRef}
      className="relative h-full w-full touch-none overflow-hidden select-none"
      onPointerMove={track}
      onPointerDown={track}
      onPointerLeave={() => {
        cursor.current = null
      }}
      data-testid={moving ? 'firefly-game' : 'touch-game'}
    >
      {twinkles.map((t, i) => (
        <span
          key={i}
          className={`s2-twinkle-dot pointer-events-none absolute rounded-full ${theme.name === 'farm' ? 'bg-(--accent)' : 'bg-(--text)'}`}
          style={{ left: `${t.left}%`, top: `${t.top}%`, width: t.size, height: t.size, animationDelay: `${t.delay}s` }}
        />
      ))}

      <p className="pointer-events-none absolute inset-x-0 top-4 text-center text-xl font-semibold text-(--text) opacity-70">
        {moving ? `Follow the ${friend} with the mouse!` : `Hold the mouse on the ${friend}!`}
      </p>

      {/* Positioned by the frame loop; the inner boxes center the ring and sprite on that point. */}
      <div
        ref={flierRef}
        className={`pointer-events-none absolute top-0 left-0 ${lit ? 's2-lit' : ''}`}
        style={{ transform: 'translate(-9999px, -9999px)' }}
        data-testid="firefly-anchor"
        data-radius={radius}
      >
        {/* The catch circle: a faint track, and an arc that fills while the cursor holds on. */}
        <svg
          className="absolute overflow-visible"
          style={{ left: -ringBox / 2, top: -ringBox / 2 }}
          width={ringBox}
          height={ringBox}
          viewBox={`0 0 ${ringBox} ${ringBox}`}
          aria-hidden="true"
        >
          <circle
            cx={ringBox / 2}
            cy={ringBox / 2}
            r={ringR}
            fill="none"
            stroke="var(--text)"
            strokeOpacity={0.18}
            strokeWidth={5}
            strokeDasharray="6 10"
          />
          <circle
            ref={ringRef}
            cx={ringBox / 2}
            cy={ringBox / 2}
            r={ringR}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            transform={`rotate(-90 ${ringBox / 2} ${ringBox / 2})`}
            data-testid="hold-ring"
          />
        </svg>
        <div
          className="absolute"
          style={{ left: -spriteSize / 2, top: -spriteSize / 2, width: spriteSize, height: spriteSize }}
          data-testid="firefly"
          data-lit={lit}
          data-caught={caught}
        >
          <div
            className="s2-halo absolute rounded-full opacity-40"
            style={{
              inset: -spriteSize * 0.2,
              background: `radial-gradient(circle, ${theme.accent}aa 0%, ${theme.accent}33 45%, transparent 70%)`,
            }}
          />
          <div className="s2-flier relative">
            <Sprite name="target" size={spriteSize} animated />
          </div>
        </div>
      </div>
    </div>
  )
}

export function TouchTheFirefly(props: GameProps) {
  return <FireflyGame {...props} moving={false} />
}

export function FollowTheFirefly(props: GameProps) {
  return <FireflyGame {...props} moving />
}
