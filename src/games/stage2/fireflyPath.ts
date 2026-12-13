// === Follow the Firefly: flight paths ===
// The firefly flies along a chain of cubic bezier segments.
// Level 1: long, gentle arcs. Level 2: livelier smooth curves. Level 3: short straight hops that zigzag.
// Plain functions, no React, so the motion is easy to reason about and reuse.
import type { Level } from '../../shared/useDifficulty'
import { clamp, randomBetween } from './hooks'

export interface Pt {
  x: number
  y: number
}

export interface Bounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

export interface Segment {
  p0: Pt
  p1: Pt
  p2: Pt
  p3: Pt
  /** Seconds to fly the whole segment */
  duration: number
  elapsed: number
  /** Ease out (used for the quick dash away after a catch) instead of steady flight */
  ease: boolean
}

/** Flight state carried from one segment to the next. */
export interface Flight {
  segment: Segment
  /** Unit direction the firefly is heading at the end of the segment */
  heading: Pt
  /** Zigzag side for level 3: +1 or -1, flipped each hop */
  zig: number
}

/** Pixels per second for each level. */
export const SPEED: Record<Level, number> = { 1: 55, 2: 110, 3: 190 }

const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y })
const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y })
const scale = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k })
const len = (a: Pt): number => Math.hypot(a.x, a.y)
const unit = (a: Pt): Pt => {
  const l = len(a)
  return l > 0.0001 ? scale(a, 1 / l) : { x: 1, y: 0 }
}
const rotate = (a: Pt, rad: number): Pt => ({
  x: a.x * Math.cos(rad) - a.y * Math.sin(rad),
  y: a.x * Math.sin(rad) + a.y * Math.cos(rad),
})
const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

export function distance(a: Pt, b: Pt): number {
  return len(sub(a, b))
}

function inside(p: Pt, b: Bounds): boolean {
  return p.x >= b.minX && p.x <= b.maxX && p.y >= b.minY && p.y <= b.maxY
}

export function clampToBounds(p: Pt, b: Bounds): Pt {
  return { x: clamp(p.x, b.minX, b.maxX), y: clamp(p.y, b.minY, b.maxY) }
}

export function randomPoint(b: Bounds): Pt {
  return { x: randomBetween(b.minX, b.maxX), y: randomBetween(b.minY, b.maxY) }
}

function center(b: Bounds): Pt {
  return { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 }
}

/** Position along a segment at its current elapsed time. */
export function positionOn(s: Segment): Pt {
  const raw = clamp(s.elapsed / s.duration, 0, 1)
  const t = s.ease ? 1 - (1 - raw) ** 3 : raw
  const u = 1 - t
  return {
    x: u * u * u * s.p0.x + 3 * u * u * t * s.p1.x + 3 * u * t * t * s.p2.x + t * t * t * s.p3.x,
    y: u * u * u * s.p0.y + 3 * u * u * t * s.p1.y + 3 * u * t * t * s.p2.y + t * t * t * s.p3.y,
  }
}

function approxLength(p0: Pt, p1: Pt, p2: Pt, p3: Pt): number {
  const chord = distance(p0, p3)
  const polygon = distance(p0, p1) + distance(p1, p2) + distance(p2, p3)
  return (chord + polygon) / 2
}

/** A target roughly ahead of `heading`, between minD and maxD away, inside the bounds. */
function pickAhead(from: Pt, heading: Pt, minD: number, maxD: number, spread: number, b: Bounds): Pt {
  for (let i = 0; i < 16; i++) {
    const dir = rotate(heading, randomBetween(-spread, spread) * (1 + i / 8))
    const p = add(from, scale(dir, randomBetween(minD, maxD)))
    if (inside(p, b)) return p
  }
  // Boxed in: head back toward the middle.
  const toCenter = unit(sub(center(b), from))
  return clampToBounds(add(from, scale(toCenter, randomBetween(minD, maxD))), b)
}

function makeSegment(p0: Pt, p1: Pt, p2: Pt, p3: Pt, speed: number, b: Bounds): Segment {
  // Keeping every control point in bounds keeps the whole curve in bounds.
  const c1 = clampToBounds(p1, b)
  const c2 = clampToBounds(p2, b)
  return { p0, p1: c1, p2: c2, p3, duration: Math.max(0.4, approxLength(p0, c1, c2, p3) / speed), elapsed: 0, ease: false }
}

/** The next stretch of flight from `from`, shaped by the level. */
export function nextFlight(level: Level, from: Pt, prev: Pick<Flight, 'heading' | 'zig'>, b: Bounds): Flight {
  const speed = SPEED[level]
  const span = Math.min(b.maxX - b.minX, b.maxY - b.minY)

  if (level === 3) {
    // Zigzag: short straight hops, alternating left and right of the overall drift.
    const zig = -prev.zig
    let drift = prev.heading
    let target: Pt | null = null
    for (let i = 0; i < 12 && !target; i++) {
      const hop = rotate(drift, zig * randomBetween(0.8, 1.1))
      const p = add(from, scale(hop, randomBetween(0.18, 0.28) * span + 50))
      if (inside(p, b)) target = p
      else drift = rotate(unit(sub(center(b), from)), randomBetween(-0.6, 0.6))
    }
    const p3 = target ?? clampToBounds(add(from, scale(unit(sub(center(b), from)), 120)), b)
    const segment = makeSegment(from, lerp(from, p3, 1 / 3), lerp(from, p3, 2 / 3), p3, speed, b)
    return { segment, heading: drift, zig }
  }

  // Smooth flight: the curve leaves in the direction the firefly was already heading.
  const [minD, maxD, spread, bend] = level === 1 ? [0.35, 0.6, 0.9, 0.35] : [0.45, 0.8, 1.4, 0.6]
  const p3 = pickAhead(from, prev.heading, minD * span + 60, maxD * span + 60, spread, b)
  const d = distance(from, p3)
  const p1 = add(from, scale(prev.heading, d / 3))
  const arrive = rotate(unit(sub(p3, from)), randomBetween(-bend, bend))
  const p2 = sub(p3, scale(arrive, d / 3))
  const segment = makeSegment(from, p1, p2, p3, speed, b)
  return { segment, heading: unit(sub(segment.p3, segment.p2)), zig: prev.zig }
}

/** A quick dash away from the cursor after a catch. */
export function dashAway(from: Pt, cursor: Pt | null, b: Bounds, seconds: number): Flight {
  let best = randomPoint(b)
  let bestScore = -1
  for (let i = 0; i < 12; i++) {
    const p = randomPoint(b)
    // Far from the cursor, and not so close to where it is now that it barely moves.
    const score = Math.min(cursor ? distance(p, cursor) : 400, 400) + Math.min(distance(p, from), 250) * 0.5
    if (score > bestScore) {
      best = p
      bestScore = score
    }
  }
  const dir = unit(sub(best, from))
  const side = rotate(dir, Math.PI / 2)
  const arc = scale(side, distance(from, best) * randomBetween(-0.25, 0.25))
  const segment: Segment = {
    p0: from,
    p1: clampToBounds(add(lerp(from, best, 1 / 3), arc), b),
    p2: clampToBounds(add(lerp(from, best, 2 / 3), arc), b),
    p3: best,
    duration: seconds,
    elapsed: 0,
    ease: true,
  }
  return { segment, heading: dir, zig: 1 }
}
