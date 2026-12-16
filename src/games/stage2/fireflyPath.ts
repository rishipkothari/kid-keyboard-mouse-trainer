// === Follow the Firefly: flight paths ===
// The firefly flies along a chain of cubic bezier segments: long, gentle arcs at a steady speed.
// After a catch it dashes away from the cursor (and, in the static game, then sits still).
// Plain functions, no React, so the motion is easy to reason about and reuse.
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
}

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

/** The next stretch of gentle flight from `from`, at `speed` px per second. */
export function nextFlight(speed: number, from: Pt, prev: Pick<Flight, 'heading'>, b: Bounds): Flight {
  const span = Math.min(b.maxX - b.minX, b.maxY - b.minY)
  // The curve leaves in the direction the firefly was already heading.
  const p3 = pickAhead(from, prev.heading, 0.35 * span + 60, 0.6 * span + 60, 0.9, b)
  const d = distance(from, p3)
  const p1 = add(from, scale(prev.heading, d / 3))
  const arrive = rotate(unit(sub(p3, from)), randomBetween(-0.35, 0.35))
  const p2 = sub(p3, scale(arrive, d / 3))
  const segment = makeSegment(from, p1, p2, p3, speed, b)
  return { segment, heading: unit(sub(segment.p3, segment.p2)) }
}

/**
 * A quick dash away from the cursor after a catch. Not fully random: it tries 24 random spots and
 * takes the one farthest from the cursor, never one closer than MIN_JUMP of the play area to where it was
 * (unless the area is too small for any), so it always moves somewhere clearly new.
 */
export const MIN_JUMP = 0.4
export function dashAway(from: Pt, cursor: Pt | null, b: Bounds, seconds: number): Flight {
  const minJump = MIN_JUMP * Math.min(b.maxX - b.minX, b.maxY - b.minY) + 60
  let best = randomPoint(b)
  let bestScore = -Infinity
  for (let i = 0; i < 24; i++) {
    const p = randomPoint(b)
    const jump = distance(p, from)
    const away = Math.min(cursor ? distance(p, cursor) : 400, 400)
    // Far enough to be a real move counts most; then far from the cursor; then a longer jump.
    const score = (jump >= minJump ? 1000 : 0) + away + Math.min(jump, 250) * 0.5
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
  return { segment, heading: dir }
}
