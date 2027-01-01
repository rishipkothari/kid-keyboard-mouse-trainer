// === GAME 12: NUMBER CODE ===
// Number keys, tier 2: type the code on the sign to open the door (treehouse, rocket hatch, barn).
// Each right digit clicks into the next tile; a wrong one shakes the tile and waits (a miss only
// from level 2). The whole code opens the door and a friend pops out to say hello.
// Level 1: 2 digits. Level 2: 3 digits. Level 3: 4 digits, like a PIN.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAudio } from '../audio/useAudio'
import type { Level } from '../shared/useDifficulty'
import { useTheme } from '../themes/ThemeContext'
import type { ThemeName } from '../themes/themes'
import { Sprite } from '../themes/sprites/Sprite'
import { DOOR_SCENES, SCENE_H, SCENE_W } from '../themes/sprites/stage9/Doors'
import { shakeElement, useTimeouts } from './stage4/keyboard'
import { NumberRow, type Pressed } from './stage9/NumberRow'
import { useIdleHint, useNumberKeys } from './stage9/numbers'
import './stage4/stage4.css'
import './stage9/stage9.css'
import type { GameProps } from './types'

/** From the last digit to the score: long enough to see the door swing open */
const OPEN_MS = 800
/** From the last digit to a fresh code and a closed door */
const NEXT_MS = 2600
const HINT_MS = 3000

/** The sign's look per theme: a wooden plank, a glowing screen, a painted board. */
const SIGN: Record<ThemeName, string> = {
  forest: 'bg-[#8b5a2b] text-[#fef3c7] ring-[#5b3413]',
  space: 'bg-[#0f172a] text-[#4ade80] ring-[#475569]',
  farm: 'bg-white text-[#b91c1c] ring-[#7f1d1d]',
}

function codeLength(level: Level): number {
  return level + 1
}

/** A random code. Early levels skip 0 (the hardest key to find) and never repeat a digit back to back. */
function makeCode(level: Level, prev: string | null): string {
  const digits = level === 1 ? '123456789' : '0123456789'
  for (;;) {
    let code = ''
    while (code.length < codeLength(level)) {
      const d = digits[Math.floor(Math.random() * digits.length)]
      if (d !== code[code.length - 1]) code += d
    }
    if (code !== prev) return code
  }
}

interface CodeState {
  code: string
  /** Codes before this one; also a React key */
  index: number
  typed: number
  done: boolean
  level: Level
}

export function NumberCode({ level, onSuccess, onMiss, paused }: GameProps) {
  const audio = useAudio()
  const theme = useTheme()
  const later = useTimeouts()
  const [state, setState] = useState<CodeState>(() => ({ code: makeCode(level, null), index: 0, typed: 0, done: false, level }))
  const [pressed, setPressed] = useState<Pressed | null>(null)
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState(0)
  const tileRef = useRef<HTMLDivElement>(null)
  const doorRef = useRef<HTMLDivElement>(null)
  const pressId = useRef(0)
  // The level when a timer fires (it may have changed on the break screen since the key press).
  const levelRef = useRef(level)
  useEffect(() => {
    levelRef.current = level
  }, [level])

  // A new level (after the break) brings a longer code.
  if (state.level !== level && !state.done) {
    setState({ code: makeCode(level, state.code), index: state.index + 1, typed: 0, done: false, level })
  }

  const onDigit = useCallback(
    (digit: string) => {
      const { code, typed, done, index } = state
      if (done) return
      const right = digit === code[typed]
      pressId.current += 1
      setPressed({ key: digit, id: pressId.current, right })

      if (!right) {
        shakeElement(tileRef.current)
        setWrong((w) => w + 1)
        if (level > 1) {
          setMisses((m) => m + 1)
          onMiss(`The sign says ${code[typed]}.`)
        }
        return
      }

      audio.click()
      const finished = typed + 1 === code.length
      setState({ ...state, typed: typed + 1, done: finished })
      if (finished) {
        audio.unwrap()
        later(() => {
          const box = doorRef.current?.getBoundingClientRect()
          onSuccess(box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : undefined)
        }, OPEN_MS)
        later(() => {
          setState({ code: makeCode(levelRef.current, code), index: index + 1, typed: 0, done: false, level: levelRef.current })
        }, NEXT_MS)
      }
    },
    [audio, later, level, onMiss, onSuccess, state],
  )
  useNumberKeys(onDigit, paused)

  const { code, typed, done, index } = state
  const idle = useIdleHint(`${index}-${pressed?.id ?? 0}`, level === 1 && !done && !paused, HINT_MS)
  const scene = DOOR_SCENES[theme.name]
  const { doorway, Back, Panel } = scene
  const box = {
    left: `${(doorway.x / SCENE_W) * 100}%`,
    top: `${(doorway.y / SCENE_H) * 100}%`,
    width: `${(doorway.w / SCENE_W) * 100}%`,
    height: `${(doorway.h / SCENE_H) * 100}%`,
  }
  const tile = code.length === 4 ? 'min(12vh, 6rem, 17vw)' : 'min(13vh, 6.5rem, 20vw)'

  return (
    <div
      className="relative flex h-full w-full flex-wrap items-center justify-center gap-x-[5vw] gap-y-4 overflow-hidden px-4 pt-4 pb-8"
      data-testid="code-game"
      data-code={code}
      data-typed={typed}
      data-ready={!done}
      data-round={index}
      data-wrong={wrong}
      data-misses={misses}
    >
      {/* the door */}
      <div
        className="relative shrink-0"
        style={{ height: 'min(66vh, 32rem)', aspectRatio: `${SCENE_W} / ${SCENE_H}` }}
        data-testid="code-scene"
      >
        <svg viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
          <Back theme={theme} />
        </svg>
        <div ref={doorRef} className="absolute" style={box}>
          {done && (
            <div className="absolute inset-x-0 bottom-[2%] flex justify-center" data-testid="door-friend">
              <div className="s9-peek w-[96%] [&>svg]:h-auto [&>svg]:w-full">
                <Sprite name="critter" size={100} />
              </div>
            </div>
          )}
          <div className="s9-door absolute inset-0" data-open={done} data-testid="door">
            <svg viewBox={`0 0 ${doorway.w} ${doorway.h}`} className="h-full w-full" overflow="visible" aria-hidden="true">
              <Panel theme={theme} />
            </svg>
          </div>
        </div>
      </div>

      {/* the sign, the tiles and the number row */}
      <div className="flex flex-col items-center gap-[3vh]">
        <div
          className={`flex gap-[0.25em] rounded-3xl px-8 py-2 font-mono text-[clamp(2.6rem,9vh,5rem)] leading-none font-black tracking-wider shadow-xl ring-8 ${SIGN[theme.name]}`}
          data-testid="code-sign"
          aria-label={`Code ${code.split('').join(' ')}`}
        >
          {code.split('').map((d, i) => (
            <span
              key={i}
              className={`inline-block rounded-2xl px-2 py-1 ${
                i === typed && !done ? 's4-breathe bg-(--accent) text-(--accent-text)' : i < typed ? 'opacity-50' : ''
              }`}
            >
              {d}
            </span>
          ))}
        </div>

        <div className="flex gap-[min(2vw,1.2rem)]" data-testid="code-tiles">
          {code.split('').map((d, i) => {
            const filled = i < typed
            const current = i === typed && !done
            return (
              <div key={`${index}-${i}`} className={done ? 's4-hop' : undefined} style={done ? { animationDelay: `${i * 0.09}s` } : undefined}>
                <div
                  ref={current ? tileRef : undefined}
                  key={filled ? 'filled' : 'empty'}
                  data-testid="code-tile"
                  data-filled={filled}
                  data-current={current || undefined}
                  className={`flex items-center justify-center rounded-3xl font-extrabold shadow-lg ${
                    filled
                      ? 's4-fill bg-(--accent) text-(--accent-text)'
                      : current
                        ? 'border-[6px] border-(--accent) bg-(--surface) text-(--text)'
                        : 'border-4 border-dashed border-(--text)/40 bg-(--surface)/50 text-(--text)'
                  }`}
                  style={{ width: tile, height: tile, fontSize: `calc(${tile} * 0.62)`, lineHeight: 1 }}
                >
                  {filled ? d : <span className="mt-[30%] block h-[8%] w-1/2 rounded-full bg-current opacity-40" aria-hidden="true" />}
                </div>
              </div>
            )
          })}
        </div>

        <NumberRow pressed={pressed} hint={idle ? code[typed] : null} />
      </div>
    </div>
  )
}
