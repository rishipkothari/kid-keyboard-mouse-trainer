// === GAME: CLIMB (scroll wheel only, no clicking) ===
// The theme's critter stands at the bottom of a tall ladder: a tree with planks in the forest,
// a launch tower in space, a barn ladder on the farm. Each turn of the mouse wheel climbs one rung,
// and the scene moves with the climber. At the top a friend cheers, then the climber slides back down.
// Level 1: any wheel direction climbs. Levels 2-3: rolling toward you climbs, away slips down a rung.
// Level 3: standing still for 2 seconds slowly slides the climber down.
import { useEffect, useRef, useState } from 'react'
import { useAudio } from '../audio/useAudio'
import { Sprite } from '../themes/sprites/Sprite'
import { useTheme } from '../themes/ThemeContext'
import { ClimbScene, FRIEND_DX, MouseHint, Sparkles } from './stage5/ClimbArt'
import { RUNGS, cameraOffset, climbLayout, feedWheel, feetY, wheelPixels } from './stage5/climb'
import { useElementSize } from './stage3/useElementSize'
import type { GameProps } from './types'
import './stage5/climb.css'

/** Rungs per second, going up and slipping down */
const CLIMB_SPEED = 6
const SLIP_SPEED = 4
/** Sliding back to the ground after the top, rungs per second */
const SLIDE_SPEED = 14
/** Steps waiting to happen; more wheel turns than this are dropped, so a flick can't skip ahead. */
const MAX_QUEUE = 2
/** The next rung starts once the climber is this close to the current one, so steady scrolling flows. */
const NEXT_STEP_AT = 0.35
const CHEER_MS = 1600
const HINT_IDLE_MS = 3000
/** How long the hint stays up after turning the wheel the wrong way */
const WRONG_WAY_HINT_MS = 1800
/** Level 3: idle time before sliding down, and the time between slipped rungs */
const SLIDE_IDLE_MS = 2000
const SLIDE_EVERY_MS = 800

type Phase = 'climb' | 'cheer' | 'down'

interface View {
  pos: number
  target: number
  rungs: number
  phase: Phase
  hint: boolean
}

export function ScrollClimb({ level, onSuccess, onMiss, paused }: GameProps) {
  const audio = useAudio()
  const theme = useTheme()
  const rootRef = useRef<HTMLDivElement>(null)
  const { w, h } = useElementSize(rootRef)

  const [view, setView] = useState<View>(() => ({ pos: 0, target: 0, rungs: RUNGS[level], phase: 'climb', hint: true }))

  // Everything the wheel handler and frame loop read and write, outside React state.
  const live = useRef({
    pos: 0,
    target: 0,
    rungs: RUNGS[level],
    phase: 'climb' as Phase,
    phaseUntil: 0,
    queue: 0,
    wheelTotal: 0,
    lastInput: -Infinity,
    lastSlide: 0,
    wrongUntil: 0,
    /** onMiss fires once per slipping episode, not on every wheel event */
    missedThisSlip: false,
  })
  const props = useRef({ level, paused, onSuccess, onMiss })
  useEffect(() => {
    props.current = { level, paused, onSuccess, onMiss }
  })

  // Native wheel listener: React's onWheel is passive, and the page must not scroll.
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const s = live.current
      const { level: lvl, paused: isPaused, onMiss: miss } = props.current
      if (isPaused || s.phase !== 'climb') return
      const now = performance.now()
      s.lastInput = now
      const { total, step } = feedWheel(s.wheelTotal, wheelPixels(e, lvl === 1))
      s.wheelTotal = total
      if (step === 1) {
        s.queue = Math.min(MAX_QUEUE, Math.max(0, s.queue) + 1)
      } else if (step === -1) {
        // Wrong way (levels 2-3 only): slip down one rung and show how to roll the wheel.
        s.wrongUntil = now + WRONG_WAY_HINT_MS
        s.queue = -1
        if (s.target > 0 && !s.missedThisSlip) {
          s.missedThisSlip = true
          miss('Roll the wheel toward you!')
        }
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // The frame loop: climbing, slipping, cheering at the top and sliding back down.
  useEffect(() => {
    if (paused) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      const s = live.current
      const lvl = props.current.level

      if (s.phase === 'climb') {
        const near = Math.abs(s.target - s.pos) < NEXT_STEP_AT
        if (s.queue > 0 && near) {
          s.queue -= 1
          if (s.target < s.rungs) {
            s.target += 1
            s.missedThisSlip = false
            audio.rung(s.target)
          }
        } else if (s.queue < 0 && near) {
          s.queue = 0
          if (s.target > 0) {
            s.target -= 1
            audio.slip()
          }
        }
        // Level 3: resting too long, the climber slowly slides down.
        if (
          lvl === 3 &&
          s.queue === 0 &&
          s.target > 0 &&
          s.target === s.pos &&
          now - s.lastInput > SLIDE_IDLE_MS &&
          now - s.lastSlide > SLIDE_EVERY_MS
        ) {
          s.target -= 1
          s.lastSlide = now
          audio.slip()
        }
        const diff = s.target - s.pos
        const step = (diff > 0 ? CLIMB_SPEED : SLIP_SPEED) * dt
        s.pos = Math.abs(diff) <= step ? s.target : s.pos + Math.sign(diff) * step

        if (s.target === s.rungs && s.pos === s.rungs) {
          s.phase = 'cheer'
          s.phaseUntil = now + CHEER_MS
          s.queue = 0
          s.wheelTotal = 0
          props.current.onSuccess()
        }
      } else if (s.phase === 'cheer') {
        if (now >= s.phaseUntil) {
          s.phase = 'down'
          s.target = 0
          audio.whee()
        }
      } else {
        s.pos = Math.max(0, s.pos - SLIDE_SPEED * dt)
        if (s.pos === 0) {
          // Back on the ground: a fresh climb, sized for the level we are on now.
          s.phase = 'climb'
          s.rungs = RUNGS[props.current.level]
          s.queue = 0
          s.wheelTotal = 0
          s.lastInput = now
        }
      }

      const hint = s.phase === 'climb' && (now - s.lastInput > HINT_IDLE_MS || now < s.wrongUntil)
      setView((v) =>
        v.pos === s.pos && v.target === s.target && v.rungs === s.rungs && v.phase === s.phase && v.hint === hint
          ? v
          : { pos: s.pos, target: s.target, rungs: s.rungs, phase: s.phase, hint },
      )
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [paused, audio])

  const layout = climbLayout(view.rungs, h || 600)
  const width = Math.max(w, 360)
  const cx = Math.round(width / 2 - 50)
  const cam = h > 0 ? cameraOffset(layout, view.pos, h) : 0
  const climberSize = Math.round(Math.max(84, Math.min(112, layout.spacing * 1.1)))
  const friendSize = 96
  const topY = feetY(layout, view.rungs)
  const cheering = view.phase === 'cheer'
  // Arms and legs: tip side to side once per rung while moving.
  const moving = view.phase === 'climb' && view.pos !== view.target
  const tilt = moving ? Math.sin(view.pos * Math.PI * 2) * 9 : 0
  const hintLeft = Math.max(12, cx - 320)

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full touch-none overflow-hidden select-none"
      data-testid="climb-game"
      data-level={level}
      data-rung={view.target}
      data-rungs={view.rungs}
      data-phase={view.phase}
    >
      {w > 0 && h > 0 && (
        <div
          className="absolute bottom-0 left-0"
          style={{ width, height: layout.height, transform: `translateY(${cam}px)` }}
          data-testid="climb-world"
        >
          <ClimbScene theme={theme} layout={layout} width={width} cx={cx} />

          {/* the friend waiting at the top */}
          <div
            className="pointer-events-none absolute"
            style={{ left: cx + FRIEND_DX - friendSize / 2, bottom: topY + (theme.name === 'farm' ? 4 : 10), width: friendSize, height: friendSize }}
            data-testid="climb-friend"
            data-awake="true"
          >
            <div className={cheering ? 'climb-cheer' : undefined}>
              <Sprite name={theme.name === 'farm' ? 'mascot' : 'animal'} size={friendSize} animated={!cheering} />
            </div>
          </div>

          {/* the climber */}
          <div
            className="pointer-events-none absolute"
            style={{
              left: cx - climberSize / 2,
              bottom: feetY(layout, view.pos) - 4,
              width: climberSize,
              height: climberSize,
              zIndex: 2,
            }}
            data-testid="climber"
          >
            <div style={{ transform: `rotate(${tilt}deg)`, transformOrigin: '50% 90%' }}>
              <div className={cheering ? 'climb-cheer' : undefined}>
                <Sprite name="critter" size={climberSize} />
              </div>
            </div>
            {cheering && <Sparkles size={climberSize} />}
          </div>
        </div>
      )}

      {view.hint && (
        <div
          className="climb-hint pointer-events-none absolute z-10 flex flex-col items-center gap-2"
          style={{ left: hintLeft, bottom: '16%' }}
          data-testid="scroll-hint"
        >
          <div className="rounded-[40%] bg-(--surface)/85 p-4 shadow-xl">
            <MouseHint size={110} />
          </div>
          <div className="rounded-full bg-(--accent) px-5 py-2 text-2xl font-extrabold text-(--accent-text) shadow-lg">
            {level === 1 ? 'Roll the wheel!' : 'Roll it toward you!'}
          </div>
        </div>
      )}
    </div>
  )
}
