// === GAME 2: POP THE BALLOON ===
// Mouse Tier 2, single click: click balloons before they float off the top.
// A pop scores; a balloon that gets away is a gentle miss. Clicking empty sky does nothing.
import { useRef, useState } from 'react'
import { useTheme } from '../themes/ThemeContext'
import { Sprite } from '../themes/sprites/Sprite'
import { BALLOON_ART } from '../themes/sprites/stage2/Balloons'
import type { Level } from '../shared/useDifficulty'
import { randomBetween, useElementSize, useFrameLoop, useLatest, useTimeouts } from './stage2/hooks'
import './stage2/stage2.css'
import type { GameProps } from './types'

/** Balloon body width (px): 2x and 3x the first play-test sizes at levels 1 and 2, then a step down. */
const BALLOON_SIZE: Record<Level, number> = { 1: 160, 2: 165, 3: 120 }
/** Seconds for a balloon to float from bottom to top (varies ±15%). */
const RISE_SECONDS: Record<Level, number> = { 1: 9, 2: 6.5, 3: 4.5 }
/** Seconds between new balloons while there's room for more. */
const SPAWN_GAP: Record<Level, number> = { 1: 0.5, 2: 1.6, 3: 0.9 }
const COLORS = ['#f87171', '#60a5fa', '#facc15', '#4ade80', '#c084fc', '#fb923c', '#f472b6', '#22d3ee']
const BURST_MS = 600

/** How many balloons should be up at once. Level 3 switches between 3 and 4. */
function wantedCount(level: Level): number {
  if (level === 1) return 1
  if (level === 2) return 2
  return Math.random() < 0.5 ? 3 : 4
}

interface Balloon {
  id: number
  /** Body center (px from the play area's top-left); x is the center line it sways around */
  x: number
  y: number
  /** Body width (px) */
  size: number
  speed: number
  color: string
  sway: number
  phase: number
}

interface Burst {
  id: number
  x: number
  y: number
  size: number
  color: string
}

/** Sprite width for a body width, and where the body center sits inside the sprite. */
function spriteBox(size: number) {
  const width = size / BALLOON_ART.bodyWidth
  const height = width * BALLOON_ART.aspect
  return { width, height, bodyX: width / 2, bodyY: height * BALLOON_ART.bodyCenterY }
}

function transformFor(b: Balloon, clock: number): string {
  const box = spriteBox(b.size)
  const x = b.x + Math.sin(clock * 1.3 + b.phase) * b.sway
  return `translate(${x - box.bodyX}px, ${b.y - box.bodyY}px)`
}

const STARS = [
  [8, 20, 4],
  [22, 62, 3],
  [35, 14, 5],
  [48, 48, 3],
  [63, 24, 4],
  [76, 70, 5],
  [88, 16, 3],
  [93, 48, 4],
  [14, 84, 3],
  [56, 86, 4],
] as const

/** Background: soft clouds, or twinkling stars in space. */
function SkyDecor({ space }: { space: boolean }) {
  if (space) {
    return STARS.map(([left, top, size], i) => (
      <span
        key={i}
        className="s2-twinkle-dot pointer-events-none absolute rounded-full bg-(--text)"
        style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${i * 0.37}s` }}
      />
    ))
  }
  const cloud = 'pointer-events-none absolute rounded-full bg-(--text) opacity-10'
  return (
    <>
      <div className={`${cloud} top-[18%] left-[8%] h-14 w-40`} />
      <div className={`${cloud} top-[14%] left-[14%] h-14 w-20`} />
      <div className={`${cloud} top-[42%] right-[10%] h-12 w-36`} />
      <div className={`${cloud} top-[38%] right-[16%] h-12 w-16`} />
    </>
  )
}

export function PopTheBalloon({ level, onSuccess, onMiss, paused }: GameProps) {
  const theme = useTheme()
  const [boxRef, size] = useElementSize<HTMLDivElement>()
  const { later } = useTimeouts()
  const [balloons, setBalloons] = useState<Balloon[]>([])
  const [bursts, setBursts] = useState<Burst[]>([])

  const latest = useLatest({ level, onMiss, size })
  const live = useRef(new Map<number, Balloon>())
  const els = useRef(new Map<number, HTMLDivElement>())
  const nextId = useRef(1)
  const clock = useRef(0)
  const nextSpawnAt = useRef(0.3)
  const target = useRef(wantedCount(level))
  const targetLevel = useRef(level)
  const colorIndex = useRef(Math.floor(Math.random() * COLORS.length))

  const publish = () => setBalloons(Array.from(live.current.values()))

  function spawn(level: Level, width: number, height: number) {
    const bodySize = BALLOON_SIZE[level]
    const box = spriteBox(bodySize)
    const margin = box.width / 2 + 16
    // Prefer a lane away from the other balloons.
    let x = randomBetween(margin, Math.max(margin, width - margin))
    for (let i = 0; i < 8; i++) {
      const tooClose = [...live.current.values()].some((b) => Math.abs(b.x - x) < box.width * 1.2)
      if (!tooClose) break
      x = randomBetween(margin, Math.max(margin, width - margin))
    }
    colorIndex.current = (colorIndex.current + 1 + Math.floor(Math.random() * 3)) % COLORS.length
    const travel = height + box.height * 2
    const balloon: Balloon = {
      id: nextId.current++,
      x,
      y: height + box.bodyY + 4, // starts just below the bottom edge
      size: bodySize,
      speed: (travel / RISE_SECONDS[level]) * randomBetween(0.85, 1.15),
      color: COLORS[colorIndex.current],
      sway: randomBetween(6, 16),
      phase: randomBetween(0, Math.PI * 2),
    }
    live.current.set(balloon.id, balloon)
  }

  useFrameLoop((dt) => {
    const { level, onMiss, size } = latest.current
    if (size.width === 0 || size.height === 0) return
    clock.current += dt
    let changed = false
    if (targetLevel.current !== level) {
      // Leveled up mid-round: more balloons from now on.
      targetLevel.current = level
      target.current = wantedCount(level)
    }

    for (const b of live.current.values()) {
      b.y -= b.speed * dt
      const box = spriteBox(b.size)
      if (b.y + box.bodyY * 0.9 < 0) {
        // Floated away: the body is gone off the top.
        live.current.delete(b.id)
        changed = true
        onMiss()
        continue
      }
      const el = els.current.get(b.id)
      if (el) el.style.transform = transformFor(b, clock.current)
    }

    if (live.current.size < target.current && clock.current >= nextSpawnAt.current) {
      spawn(level, size.width, size.height)
      nextSpawnAt.current = clock.current + SPAWN_GAP[level] * randomBetween(0.8, 1.3)
      if (live.current.size >= target.current) target.current = wantedCount(level)
      changed = true
    }
    if (changed) publish()
  }, !paused)

  const pop = (b: Balloon) => {
    if (paused || !live.current.has(b.id)) return
    live.current.delete(b.id)
    publish()
    const burst: Burst = { id: b.id, x: b.x + Math.sin(clock.current * 1.3 + b.phase) * b.sway, y: b.y, size: b.size, color: b.color }
    setBursts((list) => [...list, burst])
    later(() => setBursts((list) => list.filter((x) => x.id !== burst.id)), BURST_MS)
    nextSpawnAt.current = Math.max(nextSpawnAt.current, clock.current + 0.35)
    onSuccess()
  }

  return (
    <div ref={boxRef} className="relative h-full w-full overflow-hidden select-none" data-testid="balloon-game">
      <SkyDecor space={theme.name === 'space'} />

      <p className="pointer-events-none absolute inset-x-0 top-4 text-center text-xl font-semibold text-(--text) opacity-70">
        Click a balloon to pop it!
      </p>

      {balloons.map((b) => {
        const box = spriteBox(b.size)
        const hit = Math.max(48, b.size * 1.25)
        return (
          <div
            key={b.id}
            ref={(el) => {
              if (el) els.current.set(b.id, el)
              else els.current.delete(b.id)
            }}
            className="pointer-events-none absolute top-0 left-0"
            style={{ transform: transformFor(b, clock.current), width: box.width, height: box.height, ['--balloon-color' as string]: b.color }}
          >
            <Sprite name="balloon" size={box.width} />
            <button
              type="button"
              aria-label="Balloon"
              data-testid="balloon"
              data-balloon-id={b.id}
              className="pointer-events-auto absolute cursor-pointer rounded-full focus:outline-none"
              style={{ left: box.bodyX - hit / 2, top: box.bodyY - hit / 2, width: hit, height: hit }}
              onPointerDown={(e) => {
                e.preventDefault()
                pop(b)
              }}
            />
          </div>
        )
      })}

      {bursts.map((b) => (
        <div key={b.id} className="pointer-events-none absolute" style={{ left: b.x, top: b.y }} data-testid="burst">
          <div
            className="s2-burst-ring absolute rounded-full border-4"
            style={{ borderColor: b.color, width: b.size * 1.4, height: b.size * 1.4, left: -b.size * 0.7, top: -b.size * 0.7 }}
          />
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="s2-burst-bit absolute rounded-full"
              style={{
                width: 10,
                height: 10,
                left: -5,
                top: -5,
                background: i % 3 === 0 ? '#fde047' : b.color,
                ['--angle' as string]: `${i * 36}deg`,
                ['--dist' as string]: `${b.size * 1.1 + 20}px`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
