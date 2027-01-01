// === GAME 3: WAKE THE ANIMAL ===
// Mouse Tier 3, double-click: double-click sleeping animals to wake them.
// A single click gets a gentle wiggle (and a miss) so the child feels the difference.
// Levels 2 and 3 add more animals and a soft timer bar; when it runs out, a fresh sleepy set arrives.
import { useRef, useState, type MouseEvent } from 'react'
import type { Level } from '../shared/useDifficulty'
import { useTheme } from '../themes/ThemeContext'
import type { ThemeName } from '../themes/themes'
import { Sprite } from '../themes/sprites/Sprite'
import { randomBetween, useElementSize, useFrameLoop, useLatest, useTimeouts } from './stage2/hooks'
import './stage2/stage2.css'
import { useInstruction } from '../voice/voice'
import type { GameProps } from './types'

/** Largest animal size (px) per level; shrinks to fit small screens. */
const ANIMAL_SIZE: Record<Level, number> = { 1: 240, 2: 190, 3: 160 }
/** Seconds to wake the whole set; 0 means no timer. */
const TIME_LIMIT: Record<Level, number> = { 1: 0, 2: 30, 3: 20 }
/** Wait this long after one click for a second one before calling it a single click. */
const SINGLE_CLICK_WAIT_MS = 400
/** Pause after the last animal wakes before the next sleepy set. */
const NEXT_SET_MS = 1300

const NAMES = {
  forest: ['owl', 'owls'],
  space: ['alien', 'aliens'],
  farm: ['piglet', 'piglets'],
} as const satisfies Record<ThemeName, readonly [string, string]>

interface Spot {
  x: number
  y: number
}

/** Animal centers in % of the play area. Level 1 is centered, level 2 offset, level 3 scattered. */
const LAYOUTS: Record<Level, Spot[][]> = {
  1: [[{ x: 50, y: 56 }]],
  2: [
    [
      { x: 30, y: 46 },
      { x: 70, y: 62 },
    ],
    [
      { x: 30, y: 62 },
      { x: 70, y: 46 },
    ],
  ],
  3: [
    [
      { x: 20, y: 42 },
      { x: 50, y: 66 },
      { x: 80, y: 44 },
    ],
    [
      { x: 22, y: 64 },
      { x: 50, y: 40 },
      { x: 78, y: 64 },
    ],
    [
      { x: 18, y: 50 },
      { x: 47, y: 38 },
      { x: 77, y: 62 },
    ],
    [
      { x: 20, y: 64 },
      { x: 52, y: 46 },
      { x: 80, y: 38 },
    ],
  ],
}

interface Animal {
  id: number
  x: number
  y: number
  awake: boolean
  /** Count of single-click wiggles, so each one replays the animation */
  wiggles: number
}

interface AnimalSet {
  id: number
  level: Level
  animals: Animal[]
  timeLimit: number
  /** Everyone is awake; the next set is on its way */
  done: boolean
}

function makeSet(id: number, level: Level): AnimalSet {
  const layouts = LAYOUTS[level]
  const layout = layouts[Math.floor(Math.random() * layouts.length)]
  const jitter = level === 3 ? 3 : 0
  return {
    id,
    level,
    animals: layout.map((spot, i) => ({
      id: i,
      x: spot.x + randomBetween(-jitter, jitter),
      y: spot.y + randomBetween(-jitter, jitter),
      awake: false,
      wiggles: 0,
    })),
    timeLimit: TIME_LIMIT[level],
    done: false,
  }
}

function sizeFor(level: Level, width: number, height: number): number {
  const widthShare = level === 1 ? 0.5 : level === 2 ? 0.34 : 0.25
  return Math.max(60, Math.min(ANIMAL_SIZE[level], height * 0.38, width * widthShare))
}

export function WakeTheAnimal({ level, onSuccess, onMiss, paused }: GameProps) {
  const theme = useTheme()
  const [boxRef, size] = useElementSize<HTMLDivElement>()
  const { later, cancel } = useTimeouts()
  const [one, many] = NAMES[theme.name]
  const latest = useLatest({ level, many, one, onMiss, paused })
  useInstruction([level === 1 ? `wake-${one}` : `wake-${many}`], level, paused, [`woke-${one}`, `two-clicks-${one}`, `new-${many}`])

  // The ref is the source of truth so quick clicks always see the newest set; state drives rendering.
  const current = useRef<AnimalSet>(makeSet(1, level))
  const [set, setSet] = useState(current.current)
  const remaining = useRef(current.current.timeLimit)
  const barRef = useRef<HTMLDivElement>(null)
  const pending = useRef(new Map<number, number>())

  const commit = (next: AnimalSet) => {
    current.current = next
    setSet(next)
  }

  const updateAnimal = (id: number, change: (a: Animal) => Animal) => {
    const s = current.current
    commit({ ...s, animals: s.animals.map((a) => (a.id === id ? change(a) : a)) })
  }

  const freshSet = () => {
    pending.current.forEach((t) => cancel(t))
    pending.current.clear()
    const next = makeSet(current.current.id + 1, latest.current.level)
    remaining.current = next.timeLimit
    commit(next)
  }

  // The soft timer: a bar that shrinks; when it's empty, a gentle miss and a new set.
  const timed = set.timeLimit > 0 && !set.done
  useFrameLoop((dt) => {
    const s = current.current
    remaining.current -= dt
    if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(0, remaining.current / s.timeLimit)})`
    if (remaining.current <= 0) {
      latest.current.onMiss([`new-${latest.current.many}`])
      freshSet()
    }
  }, timed && !paused)

  const wake = (id: number, at: { x: number; y: number }) => {
    updateAnimal(id, (a) => ({ ...a, awake: true }))
    const s = current.current
    if (s.animals.every((a) => a.awake)) {
      commit({ ...s, done: true })
      const setId = s.id
      later(() => {
        if (current.current.id === setId) freshSet()
      }, NEXT_SET_MS)
    }
    onSuccess(at, [`woke-${one}`])
  }

  const handleClick = (animal: Animal, e: MouseEvent<HTMLButtonElement>) => {
    if (paused || current.current.done) return
    const now = current.current.animals.find((a) => a.id === animal.id)
    if (!now || now.awake) return

    if (e.detail >= 2) {
      // Second click of a double-click: wake up!
      cancel(pending.current.get(animal.id))
      pending.current.delete(animal.id)
      const r = e.currentTarget.getBoundingClientRect()
      wake(animal.id, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
    } else if (e.detail === 1) {
      // Maybe the start of a double-click; if no second click comes, it was a single click.
      cancel(pending.current.get(animal.id))
      const timer = later(() => {
        pending.current.delete(animal.id)
        if (latest.current.paused) return
        const still = current.current.animals.find((a) => a.id === animal.id)
        if (!still || still.awake) return
        updateAnimal(animal.id, (a) => ({ ...a, wiggles: a.wiggles + 1 }))
        latest.current.onMiss([`two-clicks-${latest.current.one}`])
      }, SINGLE_CLICK_WAIT_MS)
      pending.current.set(animal.id, timer)
    }
  }

  const animalSize = sizeFor(set.level, size.width, size.height)

  return (
    <div ref={boxRef} className="relative h-full w-full overflow-hidden select-none" data-testid="animal-game">
      <p className="pointer-events-none absolute inset-x-0 top-4 text-center text-xl font-semibold text-(--text) opacity-70">
        {set.animals.length === 1 ? `Double-click the sleepy ${one}!` : `Double-click all the sleepy ${many}!`}
      </p>

      {set.timeLimit > 0 && (
        <div
          className="pointer-events-none absolute top-14 left-1/2 h-4 w-[min(60%,26rem)] -translate-x-1/2 overflow-hidden rounded-full bg-(--surface) shadow-inner"
          data-testid="animal-timer"
        >
          <div key={set.id} ref={barRef} className="h-full w-full origin-left rounded-full bg-(--accent)" />
        </div>
      )}

      {size.width > 0 &&
        set.animals.map((a) => (
          <button
            key={`${set.id}-${a.id}`}
            type="button"
            aria-label={a.awake ? `Awake ${one}` : `Sleeping ${one}`}
            data-testid="animal"
            data-awake={a.awake}
            data-wiggles={a.wiggles}
            className="animate-pop absolute cursor-pointer focus:outline-none"
            style={{
              left: (a.x / 100) * size.width - animalSize / 2,
              top: (a.y / 100) * size.height - animalSize / 2,
              width: animalSize,
              height: animalSize,
            }}
            onClick={(e) => handleClick(a, e)}
          >
            <div key={a.wiggles} className={a.wiggles > 0 ? 'animate-wiggle' : undefined}>
              <div key={String(a.awake)} className={a.awake ? 's2-hop' : 's2-breathe'}>
                <Sprite name="animal" size={animalSize} />
              </div>
            </div>

            {!a.awake && (
              <div className="pointer-events-none absolute font-extrabold text-(--text)" style={{ left: '78%', top: '-4%' }}>
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="s2-zzz absolute"
                    style={{ fontSize: animalSize * (0.12 + i * 0.03), animationDelay: `${i * 0.8}s`, opacity: 0 }}
                  >
                    z
                  </span>
                ))}
              </div>
            )}

            {a.awake && (
              <div className="pointer-events-none absolute top-1/2 left-1/2">
                {Array.from({ length: 8 }, (_, i) => (
                  <span
                    key={i}
                    className="s2-sparkle absolute block"
                    style={{
                      width: 24,
                      height: 24,
                      left: -12,
                      top: -12,
                      background: i % 2 ? '#fde047' : theme.accent,
                      clipPath: 'polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)',
                      ['--angle' as string]: `${i * 45}deg`,
                      ['--dist' as string]: `${-animalSize * 0.62}px`,
                    }}
                  />
                ))}
              </div>
            )}
          </button>
        ))}
    </div>
  )
}
