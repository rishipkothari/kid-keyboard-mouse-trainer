// === GAME: CLIMB (scroll wheel only, no clicking) ===
// The theme's critter stands at the bottom of a tall ladder: a tree with planks in the forest,
// a launch tower in space, a barn ladder on the farm. The wheel moves it the way the page would:
// scroll up climbs up a rung, scroll down climbs down a rung, and the scene moves with the climber.
// One rep is a round trip: climb up, take a snack from the friend at the top, carry it back down.
// Levels make the ladder taller; at level 3, resting on the way up for 2 seconds slowly slides the climber down.
import { useEffect, useRef, useState } from 'react'
import { useAudio } from '../audio/useAudio'
import { Sprite } from '../themes/sprites/Sprite'
import { useTheme } from '../themes/ThemeContext'
import { ClimbScene, FRIEND_DX, MouseHint, Sparkles } from './stage5/ClimbArt'
import { RUNGS, cameraOffset, climbLayout, feedWheel, feetY, wheelPixels } from './stage5/climb'
import { useElementSize } from './stage3/useElementSize'
import type { GameProps } from './types'
import './stage5/climb.css'

/** Rungs per second while climbing, either way */
const CLIMB_SPEED = 6
/** Steps waiting to happen; more wheel turns than this are dropped, so a flick can't skip ahead. */
const MAX_QUEUE = 2
/** The next rung starts once the climber is this close to the current one, so steady scrolling flows. */
const NEXT_STEP_AT = 0.35
/** At the top: the friend hands over the snack */
const GRAB_MS = 900
/** Back on the ground with the snack */
const CHEER_MS = 1400
const HINT_IDLE_MS = 3000
/** Level 3: idle time before sliding down, and the time between slipped rungs */
const SLIDE_IDLE_MS = 2000
const SLIDE_EVERY_MS = 800

/** up: climbing to the friend. grab: taking the snack. down: carrying it home. cheer: home, it scores. */
type Phase = 'up' | 'grab' | 'down' | 'cheer'

interface View {
  pos: number
  target: number
  rungs: number
  phase: Phase
  hint: boolean
}

export function ScrollClimb({ level, onSuccess, paused }: GameProps) {
  const audio = useAudio()
  const theme = useTheme()
  const rootRef = useRef<HTMLDivElement>(null)
  const climberRef = useRef<HTMLDivElement>(null)
  const { w, h } = useElementSize(rootRef)

  const [view, setView] = useState<View>(() => ({ pos: 0, target: 0, rungs: RUNGS[level], phase: 'up', hint: true }))

  // Everything the wheel handler and frame loop read and write, outside React state.
  const live = useRef({
    pos: 0,
    target: 0,
    rungs: RUNGS[level],
    phase: 'up' as Phase,
    phaseUntil: 0,
    /** Rungs waiting to be climbed: positive is up, negative is down */
    queue: 0,
    wheelTotal: 0,
    lastInput: -Infinity,
    lastSlide: 0,
  })
  const props = useRef({ level, paused, onSuccess })
  useEffect(() => {
    props.current = { level, paused, onSuccess }
  })

  // Native wheel listener: React's onWheel is passive, and the page must not scroll.
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const s = live.current
      if (props.current.paused || (s.phase !== 'up' && s.phase !== 'down')) return
      s.lastInput = performance.now()
      const { total, step } = feedWheel(s.wheelTotal, wheelPixels(e))
      s.wheelTotal = total
      if (step === 0) return
      // Scrolling up (wheel rolled away, deltaY < 0) climbs up, like moving up a page.
      const dir = -step
      s.queue = Math.sign(s.queue) === dir ? Math.max(-MAX_QUEUE, Math.min(MAX_QUEUE, s.queue + dir)) : dir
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

      if (s.phase === 'up' || s.phase === 'down') {
        const near = Math.abs(s.target - s.pos) < NEXT_STEP_AT
        if (s.queue !== 0 && near) {
          const dir = Math.sign(s.queue)
          s.queue -= dir
          const next = s.target + dir
          if (next >= 0 && next <= s.rungs) {
            s.target = next
            audio.rung(next)
          } else {
            s.queue = 0 // already at the top or the ground
          }
        }
        // Level 3, on the way up: resting too long, the climber slowly slides down.
        if (
          lvl === 3 &&
          s.phase === 'up' &&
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
        const step = CLIMB_SPEED * dt
        s.pos = Math.abs(diff) <= step ? s.target : s.pos + Math.sign(diff) * step

        if (s.phase === 'up' && s.target === s.rungs && s.pos === s.rungs) {
          s.phase = 'grab'
          s.phaseUntil = now + GRAB_MS
          s.queue = 0
          s.wheelTotal = 0
          audio.hover()
        } else if (s.phase === 'down' && s.target === 0 && s.pos === 0) {
          s.phase = 'cheer'
          s.phaseUntil = now + CHEER_MS
          s.queue = 0
          s.wheelTotal = 0
          const r = climberRef.current?.getBoundingClientRect()
          props.current.onSuccess(r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined)
        }
      } else if (now >= s.phaseUntil) {
        if (s.phase === 'grab') {
          s.phase = 'down'
          s.lastInput = now
        } else {
          // A fresh climb, sized for the level we are on now.
          s.phase = 'up'
          s.rungs = RUNGS[props.current.level]
          s.lastInput = now
        }
      }

      const hint = (s.phase === 'up' || s.phase === 'down') && now - s.lastInput > HINT_IDLE_MS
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
  const friendCheers = view.phase === 'grab'
  /** The climber holds the snack from the moment the friend hands it over until home. */
  const carrying = view.phase === 'grab' || view.phase === 'down' || cheering
  const snackSize = Math.round(climberSize * 0.55)
  const goingDown = view.phase === 'down'
  // Arms and legs: tip side to side once per rung while moving.
  const moving = (view.phase === 'up' || goingDown) && view.pos !== view.target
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
      data-hint-direction={goingDown ? 'down' : 'up'}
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
            <div className={friendCheers ? 'climb-cheer' : undefined}>
              <Sprite name={theme.name === 'farm' ? 'mascot' : 'animal'} size={friendSize} animated={!friendCheers} />
            </div>
            {/* the snack to fetch, held out by the friend until the climber takes it */}
            {!carrying && (
              <div className="animate-bob absolute" style={{ left: -snackSize * 0.55, bottom: friendSize * 0.15 }} data-testid="climb-snack">
                <Sprite name="food" size={snackSize} />
              </div>
            )}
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
            ref={climberRef}
            data-testid="climber"
          >
            <div style={{ transform: `rotate(${tilt}deg)`, transformOrigin: '50% 90%' }}>
              <div className={cheering ? 'climb-cheer' : undefined}>
                <Sprite name="critter" size={climberSize} />
              </div>
            </div>
            {carrying && (
              <div
                className={`absolute ${view.phase === 'grab' ? 'animate-pop' : ''}`}
                style={{ left: climberSize / 2 - snackSize / 2, top: -snackSize * 0.75 }}
                data-testid="climb-snack-carried"
              >
                <Sprite name="food" size={snackSize} />
              </div>
            )}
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
            <MouseHint size={110} direction={goingDown ? 'down' : 'up'} />
          </div>
          <div className="rounded-full bg-(--accent) px-5 py-2 text-2xl font-extrabold text-(--accent-text) shadow-lg">
            {goingDown ? 'Scroll down to climb down!' : 'Scroll up to climb up!'}
          </div>
        </div>
      )}
    </div>
  )
}
