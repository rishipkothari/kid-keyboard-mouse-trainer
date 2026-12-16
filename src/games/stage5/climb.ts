// === Climb helpers: rung counts, wheel-to-rung conversion and the camera ===
// Plain functions with no React, so the rules are easy to read and test.
import type { Level } from '../../shared/useDifficulty'

/** Rungs from the ground to the top, per level. */
export const RUNGS: Record<Level, number> = { 1: 6, 2: 10, 3: 14 }

/** Wheel pixels needed for one rung. A mouse notch (about 100px) is always exactly one rung. */
export const PX_PER_RUNG = 60
/** One wheel event never counts for more than this, so a trackpad flick can't race up the ladder. */
const MAX_EVENT_PX = 90
/** Browsers that report wheel lines or pages instead of pixels (deltaMode 1 and 2). */
const PX_PER_LINE = 40
const PX_PER_PAGE = 400

/** The wheel's vertical movement in pixels, whatever unit the browser reports. */
export function wheelPixels(e: Pick<WheelEvent, 'deltaY' | 'deltaX' | 'deltaMode'>, anyDirection: boolean): number {
  const unit = e.deltaMode === 1 ? PX_PER_LINE : e.deltaMode === 2 ? PX_PER_PAGE : 1
  // At level 1 every way of turning the wheel climbs, including a sideways trackpad swipe.
  const delta = anyDirection ? Math.abs(e.deltaY) + Math.abs(e.deltaX) : e.deltaY
  return delta * unit
}

/**
 * Adds one wheel event to the running total. Returns the new total and a step:
 * +1 (wheel turned toward you, enough for a rung), -1 (away from you), or 0 (not enough yet).
 * Turning the other way starts the total over, and each event gives at most one step.
 */
export function feedWheel(total: number, px: number): { total: number; step: -1 | 0 | 1 } {
  const d = Math.max(-MAX_EVENT_PX, Math.min(MAX_EVENT_PX, px))
  const next = total !== 0 && Math.sign(d) !== Math.sign(total) ? d : total + d
  if (next >= PX_PER_RUNG) return { total: 0, step: 1 }
  if (next <= -PX_PER_RUNG) return { total: 0, step: -1 }
  return { total: next, step: 0 }
}

/** Space between rungs for a game area this tall. */
export function rungSpacing(viewH: number): number {
  return Math.round(Math.max(72, Math.min(110, viewH / 5.5)))
}

/** Layout of the climb, measured up from the bottom of the world. */
export interface ClimbLayout {
  rungs: number
  /** px between rungs */
  spacing: number
  /** Height of the ground under the ladder */
  ground: number
  /** Room above the top rung for the goal (treehouse, rocket nose, barn roof) */
  top: number
  /** Total world height */
  height: number
}

export function climbLayout(rungs: number, viewH: number): ClimbLayout {
  const spacing = rungSpacing(viewH)
  const ground = 70
  const top = 300
  return { rungs, spacing, ground, top, height: ground + rungs * spacing + top }
}

/** Height (from the world's bottom) of the climber's feet at a rung position. */
export function feetY(layout: ClimbLayout, pos: number): number {
  return layout.ground + pos * layout.spacing
}

/** How far the world is shifted down so the climber stays in view, a little below the middle. */
export function cameraOffset(layout: ClimbLayout, pos: number, viewH: number): number {
  const want = feetY(layout, pos) - viewH * 0.32
  return Math.max(0, Math.min(layout.height - viewH, want))
}
