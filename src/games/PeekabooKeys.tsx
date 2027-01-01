// === GAME: PEEKABOO KEYS ===
// Keyboard: a row of holes; a critter pops up holding a sign with a letter. Typing that letter
// makes it cheer and duck back down, and another pops up somewhere else. No time pressure:
// at levels 1 and 2 a critter waits as long as it takes.
// Level 1: 3 holes, home-row letters, one critter at a time, with its key lit on a keyboard map.
// Level 2: 4 holes, any letter, two critters up (type either). Level 3: 5 holes, three critters,
// and one left waiting about 5 s ducks and pops up elsewhere (never a miss).
// A wrong key makes the critters tilt their heads: no miss at level 1, a gentle one after.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAudio } from '../audio/useAudio'
import type { Level } from '../shared/useDifficulty'
import { useTheme } from '../themes/ThemeContext'
import { HOLE_ASPECT, HOLE_LINE, HoleBack, HoleFront, PEEKER_ART, PEEKER_ASPECT } from '../themes/sprites/stage7/Peekers'
import { KeyboardMap } from './stage4/KeyArt'
import { isLetter, pickOther, useGameKeys } from './stage4/keyboard'
import { keySet } from './stage4/keys'
import './stage4/stage4.css'
import './stage7/stage7.css'
import type { GameProps } from './types'

interface LevelParams {
  holes: number
  /** Critters up at once */
  up: number
  /** Seconds a critter waits before ducking to another hole (null: forever) */
  wait: number | null
}

const LEVELS: Record<Level, LevelParams> = {
  1: { holes: 3, up: 1, wait: null },
  2: { holes: 4, up: 2, wait: null },
  3: { holes: 5, up: 3, wait: 5 },
}

const TICK_MS = 100
/** Seconds between one critter popping up and the next. */
const SPAWN_GAP = 0.6
const CHEER_S = 0.8
const DOWN_S = 0.45

type PeekState = 'up' | 'cheer' | 'down'

interface Peeker {
  id: number
  hole: number
  letter: string
  state: PeekState
  /** Seconds in the current state */
  t: number
}

const TILT = [
  { transform: 'rotate(0deg)' },
  { transform: 'rotate(-14deg)' },
  { transform: 'rotate(-10deg)', offset: 0.6 },
  { transform: 'rotate(0deg)' },
]

/** A fresh board for each level (the number of holes changes). */
export function PeekabooKeys(props: GameProps) {
  return <PeekabooBoard key={props.level} {...props} />
}

function PeekabooBoard({ level, onSuccess, onMiss, paused }: GameProps) {
  const theme = useTheme()
  const audio = useAudio()
  const Critter = PEEKER_ART[theme.name]
  const params = LEVELS[level]
  const areaRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const peekersRef = useRef<Peeker[]>([])
  const sinceSpawn = useRef(SPAWN_GAP)
  const lastHole = useRef<number | null>(null)
  const lastLetter = useRef<string | null>(null)
  const nextId = useRef(1)
  const [, setFrame] = useState(0)
  const [caught, setCaught] = useState(0)
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [moved, setMoved] = useState(0)

  useEffect(() => {
    const el = areaRef.current
    if (!el) return
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // The clock: cheering critters duck, ducked ones go, waiting ones move (level 3), new ones pop up.
  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => {
      const lvl = LEVELS[level]
      const dt = TICK_MS / 1000
      let list = peekersRef.current
      let changed = false
      let movedNow = 0
      for (const p of list) {
        p.t += dt
        if (p.state === 'cheer' && p.t >= CHEER_S) {
          p.state = 'down'
          p.t = 0
          changed = true
        } else if (p.state === 'up' && lvl.wait !== null && p.t >= lvl.wait) {
          p.state = 'down'
          p.t = 0
          lastHole.current = p.hole
          movedNow += 1
          changed = true
        }
      }
      const before = list.length
      list = list.filter((p) => !(p.state === 'down' && p.t >= DOWN_S))
      if (list.length !== before) changed = true

      sinceSpawn.current += dt
      const waiting = list.filter((p) => p.state === 'up').length
      const free = Array.from({ length: lvl.holes }, (_, i) => i).filter((h) => !list.some((p) => p.hole === h))
      if (waiting < lvl.up && free.length > 0 && sinceSpawn.current >= SPAWN_GAP) {
        const hole = pickOther(free, lastHole.current)
        const taken = list.map((p) => p.letter)
        const letters = keySet(level).filter((k) => isLetter(k) && !taken.includes(k))
        const letter = pickOther(letters, lastLetter.current)
        lastLetter.current = letter
        list = [...list, { id: nextId.current++, hole, letter, state: 'up', t: 0 }]
        sinceSpawn.current = 0
        changed = true
        audio.hover()
      }
      peekersRef.current = list
      if (movedNow) setMoved((m) => m + movedNow)
      if (changed) setFrame((f) => (f + 1) % 1_000_000)
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [audio, level, paused])

  const onKey = useCallback(
    (key: string) => {
      if (!isLetter(key)) return
      const list = peekersRef.current
      const found = list.find((p) => p.state === 'up' && p.letter === key)
      const area = areaRef.current
      if (!found) {
        // A wrong key: the critters tilt their heads, puzzled.
        area?.querySelectorAll('[data-state="up"] [data-head]').forEach((el) => el.animate(TILT, { duration: 700, easing: 'ease-in-out' }))
        setWrong((w) => w + 1)
        if (level > 1) {
          setMisses((m) => m + 1)
          const up = list.find((p) => p.state === 'up')
          onMiss(`That was ${key.toUpperCase()}.${up ? ` Look for ${up.letter.toUpperCase()}.` : ''}`)
        }
        return
      }
      found.state = 'cheer'
      found.t = 0
      lastHole.current = found.hole
      sinceSpawn.current = 0
      const sign = area?.querySelector(`[data-peeker-id="${found.id}"]`)
      const r = sign?.getBoundingClientRect()
      setCaught((c) => c + 1)
      // The sparks burst at the critter (its middle, where the sign meets the head).
      onSuccess(r ? { x: r.left + r.width / 2, y: r.top + r.height * 0.45 } : undefined)
      setFrame((f) => (f + 1) % 1_000_000)
    },
    [level, onMiss, onSuccess],
  )
  useGameKeys(onKey, paused)

  const peekers = peekersRef.current
  const n = params.holes
  const mapH = level === 1 ? 170 : 0
  const promptH = 70
  // Hole width: fit n across, and the critter plus hole into the height left.
  const critterShare = 0.74
  const tallPerW = critterShare * PEEKER_ASPECT * 1.15 + HOLE_ASPECT * (1 - HOLE_LINE + 0.35) + 0.08
  const holeW = Math.max(
    90,
    Math.floor(Math.min(290, (box.w - 48) / n - 28, (box.h - mapH - promptH - 40) / tallPerW)),
  )
  const critterW = holeW * critterShare
  const critterH = critterW * PEEKER_ASPECT
  const windowH = critterH * 1.15
  const holeH = holeW * HOLE_ASPECT
  const below = holeH * (1 - HOLE_LINE)
  const firstUp = peekers.find((p) => p.state === 'up')

  return (
    <div
      ref={areaRef}
      className="relative flex h-full w-full flex-col items-center"
      data-testid="peekaboo"
      data-level={level}
      data-holes={n}
      data-up={peekers.filter((p) => p.state === 'up').length}
      data-caught={caught}
      data-misses={misses}
      data-wrong={wrong}
      data-moved={moved}
    >
      <p className="relative z-10 pt-3 text-center text-2xl font-bold text-(--text) opacity-80 sm:text-3xl" style={{ height: promptH }}>
        {level === 1 && firstUp ? `Type ${firstUp.letter.toUpperCase()}!` : 'Type the letter on a sign!'}
      </p>

      <div className={`flex flex-1 items-center justify-center ${level === 1 ? '' : 'pb-[8vh]'}`}>
        <div className="flex items-end justify-center gap-7">
          {Array.from({ length: n }, (_, hole) => {
            const p = peekers.find((x) => x.hole === hole)
            // Every other hole sits a little higher, so the row looks like a meadow, not a shelf.
            const lift = hole % 2 === 0 ? holeH * 0.35 : 0
            return (
              <div
                key={hole}
                className="relative"
                style={{ width: holeW, height: windowH + below, marginBottom: lift }}
                data-testid="hole"
              >
                <div className="absolute bottom-0 left-0 z-0">
                  <HoleBack theme={theme.name} width={holeW} />
                </div>
                <div
                  className="absolute left-1/2 z-10 -translate-x-1/2 overflow-hidden"
                  style={{ bottom: below, width: holeW * 0.9, height: windowH }}
                >
                  {p && (
                    <div
                      key={p.id}
                      className={`absolute bottom-0 left-1/2 ${p.state === 'down' ? 's7-peek-down' : 's7-peek-up'}`}
                      style={{ width: critterW, marginLeft: -critterW / 2 }}
                      data-testid="peeker"
                      data-peeker-id={p.id}
                      data-letter={p.letter}
                      data-state={p.state}
                    >
                      <div className={p.state === 'cheer' ? 's7-cheer' : p.state === 'up' ? 's7-idle' : ''}>
                        <Critter theme={theme} size={critterW} letter={p.letter} happy={p.state !== 'up'} />
                      </div>
                    </div>
                  )}
                </div>
                <div className="pointer-events-none absolute bottom-0 left-0 z-20">
                  <HoleFront theme={theme.name} width={holeW} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {level === 1 && (
        <div className="relative z-10 flex justify-center pb-3">
          <KeyboardMap target={firstUp?.letter ?? ''} />
        </div>
      )}
    </div>
  )
}
