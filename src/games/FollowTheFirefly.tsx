// === GAME 1: FOLLOW THE FIREFLY ===
// Mouse Tier 1, cursor awareness: move the cursor onto the glowing friend. No clicking.
// The friend floats along bezier paths; touching it lights it up, scores, and it dashes somewhere new.
import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { useAudio } from '../audio/useAudio'
import { useTheme } from '../themes/ThemeContext'
import type { ThemeName } from '../themes/themes'
import { Sprite } from '../themes/sprites/Sprite'
import { dashAway, distance, nextFlight, positionOn, randomPoint, type Bounds, type Flight, type Pt } from './stage2/fireflyPath'
import { useElementSize, useFrameLoop, useLatest, useTimeouts } from './stage2/hooks'
import './stage2/stage2.css'
import type { GameProps } from './types'

/** How close the cursor must get (distance from the friend's center, px). */
const HITBOX = { 1: 80, 2: 60, 3: 45 } as const
/** Drawn size of the friend (px). */
const SPRITE_SIZE = { 1: 130, 2: 110, 3: 90 } as const
/** After a catch: how long it glows, and how long before it can be caught again (s). */
const LIT_MS = 600
const DASH_SECONDS = 0.7
const COOLDOWN_SECONDS = 1
/** Play the soft "getting close" tone within this many px beyond the hitbox, at most this often. */
const NEAR_EXTRA = 90
const HOVER_GAP_SECONDS = 0.9

const FRIEND: Record<ThemeName, string> = { forest: 'firefly', space: 'comet', farm: 'butterfly' }

function boundsFor(width: number, height: number, sprite: number): Bounds {
  const pad = sprite / 2 + 12
  return {
    minX: pad,
    maxX: Math.max(pad, width - pad),
    // Leave room for the hint at the top and the messages at the bottom.
    minY: Math.min(height / 2, pad + 40),
    maxY: Math.max(height / 2, height - pad - 30),
  }
}

export function FollowTheFirefly({ level, onSuccess, paused }: GameProps) {
  const audio = useAudio()
  const theme = useTheme()
  const [boxRef, size] = useElementSize<HTMLDivElement>()
  const flierRef = useRef<HTMLDivElement>(null)
  const { later } = useTimeouts()
  const [lit, setLit] = useState(false)
  const [caught, setCaught] = useState(0)

  const latest = useLatest({ level, onSuccess, size })
  const flight = useRef<Flight | null>(null)
  const pos = useRef<Pt>({ x: 0, y: 0 })
  const cursor = useRef<Pt | null>(null)
  const clock = useRef(0)
  const catchableAt = useRef(0)
  const lastHover = useRef(-10)

  const spriteSize = SPRITE_SIZE[level]

  useFrameLoop((dt) => {
    const { level, onSuccess, size } = latest.current
    if (size.width === 0 || size.height === 0) return
    clock.current += dt
    const bounds = boundsFor(size.width, size.height, SPRITE_SIZE[level])

    // Fly.
    if (!flight.current) {
      const start = randomPoint(bounds)
      flight.current = nextFlight(level, start, { heading: { x: 1, y: 0 }, zig: 1 }, bounds)
    }
    const seg = flight.current.segment
    seg.elapsed += dt
    pos.current = positionOn(seg)
    if (seg.elapsed >= seg.duration) {
      flight.current = nextFlight(level, seg.p3, flight.current, bounds)
    }

    const el = flierRef.current
    if (el) {
      const { x, y } = pos.current
      el.style.transform = `translate(${x}px, ${y}px)`
      el.dataset.x = String(Math.round(x))
      el.dataset.y = String(Math.round(y))
    }

    // Touch check, whether the cursor moved onto the friend or the friend flew under the cursor.
    const c = cursor.current
    if (!c || clock.current < catchableAt.current) return
    const d = distance(c, pos.current)
    if (d <= HITBOX[level]) {
      catchableAt.current = clock.current + COOLDOWN_SECONDS
      flight.current = dashAway(pos.current, c, bounds, DASH_SECONDS)
      setLit(true)
      setCaught((n) => n + 1)
      later(() => setLit(false), LIT_MS)
      onSuccess()
    } else if (d <= HITBOX[level] + NEAR_EXTRA && clock.current - lastHover.current > HOVER_GAP_SECONDS) {
      lastHover.current = clock.current
      audio.hover()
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

  return (
    <div
      ref={boxRef}
      className="relative h-full w-full touch-none overflow-hidden select-none"
      onPointerMove={track}
      onPointerDown={track}
      onPointerLeave={() => {
        cursor.current = null
      }}
      data-testid="firefly-game"
    >
      {twinkles.map((t, i) => (
        <span
          key={i}
          className={`s2-twinkle-dot pointer-events-none absolute rounded-full ${theme.name === 'farm' ? 'bg-(--accent)' : 'bg-(--text)'}`}
          style={{ left: `${t.left}%`, top: `${t.top}%`, width: t.size, height: t.size, animationDelay: `${t.delay}s` }}
        />
      ))}

      <p className="pointer-events-none absolute inset-x-0 top-4 text-center text-xl font-semibold text-(--text) opacity-70">
        Move the mouse to touch the {FRIEND[theme.name]}!
      </p>

      {/* Positioned by the frame loop; the inner box centers the sprite on that point. */}
      <div
        ref={flierRef}
        className={`pointer-events-none absolute top-0 left-0 ${lit ? 's2-lit' : ''}`}
        style={{ transform: 'translate(-9999px, -9999px)' }}
        data-testid="firefly-anchor"
      >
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
