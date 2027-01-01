// === GAME 6: KEY CRITTERS ===
// Keyboard tier 1: press the key on screen and a critter pops out.
// Level 1: home row, giant letter. Level 2: whole alphabet with a keyboard map.
// Level 3: alphabet plus Space, Enter and arrows, drawn as real key shapes.
import { useCallback, useRef, useState, type CSSProperties } from 'react'
import { Sprite } from '../themes/sprites/Sprite'
import type { Level } from '../shared/useDifficulty'
import { KeyCap, KeyboardMap, LetterTile } from './stage4/KeyArt'
import { isLetter, pickOther, shakeElement, useGameKeys, useTimeouts } from './stage4/keyboard'
import { ALPHABET, SPECIAL_KEYS, isSpecial, keyLabel, keySet } from './stage4/keys'
import './stage4/stage4.css'
import type { GameProps } from './types'

const BURST_MS = 1400
/** At level 3, a special key comes up at least every third key, and often sooner. */
const SPECIAL_CHANCE = 0.35
const MAX_LETTERS_BETWEEN_SPECIALS = 2

interface Burst {
  id: number
  dx: number
  up: number
  spin: number
}

function chooseKey(level: Level, current: string | null, lettersSinceSpecial: number): string {
  if (level < 3) return pickOther(keySet(level), current)
  const special = lettersSinceSpecial >= MAX_LETTERS_BETWEEN_SPECIALS || Math.random() < SPECIAL_CHANCE
  return pickOther(special ? SPECIAL_KEYS : ALPHABET, current)
}

function describe(key: string): string {
  if (key === 'space') return 'the Space bar'
  if (key === 'enter') return 'Enter'
  if (key.startsWith('arrow')) return `the ${keyLabel(key)} arrow`
  return key.toUpperCase()
}

export function KeyCritters({ level, onSuccess, onMiss, paused }: GameProps) {
  const [target, setTarget] = useState(() => ({ key: chooseKey(level, null, 0), id: 0 }))
  const [bursts, setBursts] = useState<Burst[]>([])
  const [caught, setCaught] = useState(0)
  const [misses, setMisses] = useState(0)
  const lettersSinceSpecial = useRef(0)
  const displayRef = useRef<HTMLDivElement>(null)
  const later = useTimeouts()

  const onKey = useCallback(
    (key: string) => {
      if (key !== target.key) {
        shakeElement(displayRef.current)
        setMisses((m) => m + 1)
        onMiss(`${isLetter(key) ? `That was ${keyLabel(key)}. ` : ''}Look for ${keyLabel(target.key)}.`)
        return
      }
      lettersSinceSpecial.current = isSpecial(key) ? 0 : lettersSinceSpecial.current + 1
      const id = target.id + 1
      // Land just beside the key, whatever its size.
      const box = displayRef.current?.getBoundingClientRect()
      const half = box ? box.width / 2 : 160
      const up = box ? box.height / 2 - 10 : 120
      const side = Math.random() < 0.5 ? -1 : 1
      setBursts((b) => [...b, { id, dx: side * (half + 85 + Math.random() * 40), up, spin: side * (8 + Math.random() * 14) }])
      later(() => setBursts((b) => b.filter((x) => x.id !== id)), BURST_MS)
      setCaught((c) => c + 1)
      setTarget({ key: chooseKey(level, key, lettersSinceSpecial.current), id })
      onSuccess(box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : undefined)
    },
    [later, level, onMiss, onSuccess, target],
  )
  useGameKeys(onKey, paused)

  const key = target.key
  const tile = level === 1 ? 'min(46vh, 22rem)' : 'min(30vh, 15rem)'
  const capUnit = isSpecial(key) ? 'min(26vh, 11rem)' : 'min(32vh, 14rem)'

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center gap-8 overflow-hidden px-4 pt-16 pb-12"
      data-testid="key-critters"
      data-misses={misses}
    >
      <p className="relative z-20 text-center text-2xl font-bold text-(--text) opacity-80 sm:text-3xl" data-testid="key-prompt">
        Press {describe(key)}!
      </p>

      <div className="relative flex items-center justify-center">
        {/* critters spring out from behind the key */}
        {bursts.map((b) => (
          <div
            key={b.id}
            className="s4-critter-burst pointer-events-none absolute top-1/2 left-1/2 z-0"
            style={{ '--dx': `${b.dx}px`, '--up': `${b.up}px`, '--spin': `${b.spin}deg` } as CSSProperties}
          >
            <Sprite name="critter" size={150} />
          </div>
        ))}

        <div
          ref={displayRef}
          className="relative z-10"
          data-testid="key-display"
          data-key={key}
          data-level={level}
          data-key-set={keySet(level).join(' ')}
        >
          <div key={target.id} className="s4-pop-in flex flex-col items-center gap-5">
            {level === 1 && <LetterTile letter={key} size={tile} />}
            {level === 2 && (
              <>
                <LetterTile letter={key} size={tile} />
                <KeyboardMap target={key} />
              </>
            )}
            {level === 3 && <KeyCap keyName={key} unit={capUnit} />}
          </div>
        </div>
      </div>

      {/* the critters caught this round */}
      <div className="absolute inset-x-0 top-3 flex justify-center gap-1" data-testid="caught" data-count={caught}>
        {Array.from({ length: caught }, (_, i) => (
          <div key={i} className="animate-pop">
            <Sprite name="critter" size={48} />
          </div>
        ))}
      </div>
    </div>
  )
}
