// === GAME 11: COUNT AND PRESS ===
// Number keys, tier 1: count the little group of things and press that number.
// Right: the things hop one by one with a rising counting note and a number bubble each.
// Wrong: they wiggle and the answer's outline shows faintly (a miss only from level 2).
// Level 1: 1-3, with the right key glowing on the number row after a quiet moment.
// Level 2: 1-6. Level 3: 1-9, and now and then an empty basket for 0.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAudio } from '../audio/useAudio'
import type { Level } from '../shared/useDifficulty'
import { useTheme } from '../themes/ThemeContext'
import type { ThemeName } from '../themes/themes'
import { Sprite } from '../themes/sprites/Sprite'
import { pickOther, useTimeouts } from './stage4/keyboard'
import { NumberRow, type Pressed } from './stage9/NumberRow'
import { useIdleHint, useNumberKeys } from './stage9/numbers'
import './stage4/stage4.css'
import './stage9/stage9.css'
import type { GameProps } from './types'

/** Time between one object's hop and the next */
const HOP_MS = 380
/** After the last hop, before the score */
const SCORE_PAUSE_MS = 350
/** After the score, before the next group */
const NEXT_MS = 900
/** Level 1: the right key glows after this long with no key pressed */
const HINT_MS = 3000
/** Level 3: how often the basket is empty (the answer is 0) */
const ZERO_CHANCE = 0.12

/** Where each count sits on a 3 x 3 grid (cells 0-8, row by row), like dice. */
const LAYOUT: Record<number, number[]> = {
  0: [],
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
  7: [0, 2, 3, 4, 5, 6, 8],
  8: [0, 1, 2, 3, 5, 6, 7, 8],
  9: [0, 1, 2, 3, 4, 5, 6, 7, 8],
}

const THINGS: Record<ThemeName, Record<'countable' | 'countableAlt', string>> = {
  forest: { countable: 'acorns', countableAlt: 'mushrooms' },
  space: { countable: 'stars', countableAlt: 'planets' },
  farm: { countable: 'eggs', countableAlt: 'apples' },
}

function maxCount(level: Level): number {
  return level === 1 ? 3 : level === 2 ? 6 : 9
}

function countsFor(level: Level): number[] {
  return Array.from({ length: maxCount(level) }, (_, i) => i + 1)
}

interface Round {
  count: number
  /** Rounds before this one; also a React key */
  index: number
  thing: 'countable' | 'countableAlt'
  level: Level
}

function newRound(level: Level, prev: Round | null): Round {
  const zero = level === 3 && prev?.count !== 0 && Math.random() < ZERO_CHANCE
  const count = zero ? 0 : pickOther(countsFor(level), prev?.count ?? null)
  // Level 1 sticks with one kind of thing; later levels mix the two.
  const thing = level === 1 || Math.random() < 0.5 ? 'countable' : 'countableAlt'
  return { count, index: prev ? prev.index + 1 : 0, thing, level }
}

export function CountAndPress({ level, onSuccess, onMiss, paused }: GameProps) {
  const audio = useAudio()
  const theme = useTheme()
  const later = useTimeouts()
  const [round, setRound] = useState<Round>(() => newRound(level, null))
  /** How many objects have hopped so far; above 0 means the answer was right and counting is on */
  const [hopped, setHopped] = useState(0)
  const [counting, setCounting] = useState(false)
  const [wrong, setWrong] = useState(0)
  const [misses, setMisses] = useState(0)
  const [pressed, setPressed] = useState<Pressed | null>(null)
  const trayRef = useRef<HTMLDivElement>(null)
  const pressId = useRef(0)
  // The level when a timer fires (it may have changed on the break screen since the key press).
  const levelRef = useRef(level)
  useEffect(() => {
    levelRef.current = level
  }, [level])

  // A new level (after the break) starts a fresh group in the new range.
  if (round.level !== level && !counting) {
    setRound(newRound(level, round))
    setWrong(0)
  }

  const onDigit = useCallback(
    (digit: string) => {
      if (counting) return
      const right = digit === String(round.count)
      pressId.current += 1
      setPressed({ key: digit, id: pressId.current, right })

      if (!right) {
        setWrong((w) => w + 1)
        if (level > 1) {
          setMisses((m) => m + 1)
          onMiss("Let's count them.")
        }
        return
      }

      setCounting(true)
      const n = round.count
      const steps = Math.max(n, 1)
      for (let i = 0; i < steps; i++) {
        later(() => {
          setHopped(i + 1)
          audio.count(i)
        }, i * HOP_MS)
      }
      later(() => {
        const box = trayRef.current?.getBoundingClientRect()
        onSuccess(box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : undefined)
      }, steps * HOP_MS + SCORE_PAUSE_MS)
      later(() => {
        setRound((r) => newRound(levelRef.current, r))
        setHopped(0)
        setWrong(0)
        setCounting(false)
      }, steps * HOP_MS + SCORE_PAUSE_MS + NEXT_MS)
    },
    [audio, counting, later, level, onMiss, onSuccess, round.count],
  )
  useNumberKeys(onDigit, paused)

  const idle = useIdleHint(`${round.index}-${pressed?.id ?? 0}`, level === 1 && !counting && !paused, HINT_MS)
  const { count, thing, index } = round
  const cells = LAYOUT[count]
  const name = THINGS[theme.name][thing]
  const tray = 'min(50vh, 26rem, 80vw)'
  // Few things are spread out, so they can be bigger.
  const objectSize = count === 1 ? '190%' : count <= 3 ? '135%' : count <= 5 ? '118%' : '94%'

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center gap-[2.5vh] overflow-hidden px-4 pt-4 pb-8"
      data-testid="count-game"
      data-count={count}
      data-max={maxCount(level)}
      data-round={index}
      data-ready={!counting}
      data-wrong={wrong}
      data-misses={misses}
    >
      <p
        className="rounded-full bg-(--surface)/80 px-8 py-2 text-center text-[clamp(1.6rem,4.6vh,2.6rem)] font-extrabold text-(--text) shadow-lg"
        data-testid="count-prompt"
      >
        How many {name}?
      </p>

      <div
        ref={trayRef}
        className="relative rounded-[2.5rem] bg-(--surface)/85 shadow-2xl ring-8 ring-(--accent)/40"
        style={{ width: tray, height: tray }}
        data-testid="count-tray"
      >
        {/* the answer's faint outline, after a wrong try */}
        {wrong > 0 && (
          <div
            className="s9-ghost pointer-events-none absolute inset-0 flex items-center justify-center font-black"
            style={{
              fontSize: `calc(${tray} * 0.95)`,
              lineHeight: 1,
              color: 'transparent',
              WebkitTextStroke: `calc(${tray} * 0.018) var(--accent)`,
              opacity: 0.32,
            }}
            data-testid="count-ghost"
            aria-hidden="true"
          >
            {count}
          </div>
        )}

        {count === 0 ? (
          <div
            key={`basket-${index}-${wrong}`}
            className={`absolute inset-[14%] ${hopped > 0 ? 's9-hop' : wrong > 0 ? 's9-wiggle' : 's4-pop-in'}`}
            data-testid="empty-basket"
          >
            <EmptyBasket />
          </div>
        ) : (
          <div className="absolute inset-[8%] grid grid-cols-3 grid-rows-3">
            {Array.from({ length: 9 }, (_, cell) => {
              const i = cells.indexOf(cell)
              if (i < 0) return <div key={cell} />
              const done = i < hopped
              return (
                <div key={cell} className="relative flex items-center justify-center" data-testid="count-object">
                  <div
                    key={`${index}-${done ? 'hop' : wrong}`}
                    className={`shrink-0 [&>svg]:h-full [&>svg]:w-full ${
                      done ? 's9-hop' : wrong > 0 ? 's9-wiggle' : 's4-pop-in'
                    }`}
                    style={{ width: objectSize, height: objectSize, animationDelay: !done && wrong === 0 ? `${i * 0.06}s` : undefined }}
                  >
                    <Sprite name={thing} size={100} />
                  </div>
                  {done && (
                    <span
                      className="s9-badge absolute top-[-14%] left-1/2 flex h-[42%] min-w-[42%] items-center justify-center rounded-full bg-(--accent) font-black text-(--accent-text) shadow-lg ring-4 ring-white/70"
                      style={{ fontSize: `calc(${tray} * 0.085)` }}
                    >
                      {i + 1}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <NumberRow pressed={pressed} hint={idle ? String(count) : null} />
    </div>
  )
}

/** A woven basket with nothing in it: the answer is 0. */
function EmptyBasket() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <path d="M22 46 Q22 8 50 8 Q78 8 78 46" stroke="#92400e" strokeWidth="6" fill="none" strokeLinecap="round" />
      <ellipse cx="50" cy="46" rx="40" ry="10" fill="#451a03" />
      <path d="M10 46 L18 86 Q20 94 30 94 L70 94 Q80 94 82 86 L90 46 Q50 60 10 46 Z" fill="#d97706" stroke="#92400e" strokeWidth="3" />
      <path d="M14 60 Q50 72 86 60 M16 73 Q50 85 84 73" stroke="#92400e" strokeWidth="3" fill="none" />
      <path d="M30 52 L32 94 M50 56 L50 94 M70 52 L68 94" stroke="#92400e" strokeWidth="3" />
      <ellipse cx="50" cy="46" rx="40" ry="10" fill="none" stroke="#92400e" strokeWidth="4" />
    </svg>
  )
}
