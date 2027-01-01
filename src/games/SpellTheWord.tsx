// === GAME 7: SPELL THE WORD ===
// Keyboard tier 2: a picture and blanks; type the word's letters in order.
// A right letter fills the next blank; a wrong one shakes it and waits (no skipping).
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useAudio } from '../audio/useAudio'
import type { Level } from '../shared/useDifficulty'
import { isLetter, shakeElement, useGameKeys, useTimeouts } from './stage4/keyboard'
import { WordPicture } from './stage4/WordPictures'
import { SPELL_WORDS, WordBag } from './stage4/words'
import './stage4/stage4.css'
import { typedKey, wordKey, type PromptKey, type SpokenWord } from '../voice/prompts'
import { useInstruction, voice } from '../voice/voice'
import type { GameProps } from './types'

/** Pause after a finished word before the next one appears. */
const NEXT_WORD_MS = 1500
const SPARKS = 14
const SPARK_COLORS = ['#facc15', '#f472b6', '#60a5fa', '#4ade80', '#fb923c', '#c084fc']

interface WordState {
  word: SpokenWord
  /** How many words came before this one in the round; also a React key. */
  index: number
  typed: number
  done: boolean
}

const lettersOf = (word: string): PromptKey[] => word.split('').flatMap((ch) => typedKey(ch) ?? [])

export function SpellTheWord({ level, onSuccess, onMiss, paused }: GameProps) {
  const audio = useAudio()
  const later = useTimeouts()
  const [bag] = useState(() => new WordBag(SPELL_WORDS))
  const [state, setState] = useState<WordState>(() => ({ word: bag.next(level, null), index: 0, typed: 0, done: false }))
  const [misses, setMisses] = useState(0)
  const blankRef = useRef<HTMLDivElement>(null)
  const blanksRef = useRef<HTMLDivElement>(null)
  const levelRef = useRef<Level>(level)
  useEffect(() => {
    levelRef.current = level
  }, [level])

  const onKey = useCallback(
    (key: string) => {
      const { word, typed, done, index } = state
      if (done) return
      // Only letters and digits count as tries; Space, Enter, arrows and the like are ignored.
      if (!isLetter(key) && !/^[0-9]$/.test(key)) return

      if (key !== word[typed]) {
        shakeElement(blankRef.current)
        setMisses((m) => m + 1)
        const pressed = typedKey(key)
        const wanted = typedKey(word[typed])
        if (pressed && wanted) onMiss(['that-was', pressed, 'look-for', wanted])
        return
      }

      audio.hover()
      const finished = typed + 1 === word.length
      const letter = typedKey(key)
      if (letter) voice.echo(letter, ...(finished ? [wordKey(word)] : []))
      setState({ word, index, typed: typed + 1, done: finished })
      if (finished) {
        const r = blanksRef.current?.getBoundingClientRect()
        onSuccess(r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined)
        later(() => {
          setState({ word: bag.next(levelRef.current, word), index: index + 1, typed: 0, done: false })
        }, NEXT_WORD_MS)
      }
    },
    [audio, bag, later, onMiss, onSuccess, state],
  )
  useGameKeys(onKey, paused)

  const { word, typed, done, index } = state
  useInstruction(index === 0 ? ['spell-the-word', wordKey(word)] : [wordKey(word)], index, paused, lettersOf(word))
  const letters = word.split('')
  const tile = word.length === 5 ? 'min(13vh, 6.5rem, 17vw)' : 'min(14vh, 7rem, 20vw)'

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center gap-[3vh] overflow-hidden px-4 pb-16"
      data-testid="spell-word"
      data-word={word}
      data-typed={typed}
      data-ready={!done}
      data-count={index}
      data-misses={misses}
    >
      {/* the picture */}
      <div className="relative">
        <div
          key={`pic-${index}`}
          className={`flex items-center justify-center rounded-[2.5rem] bg-white p-4 shadow-2xl ring-8 ring-(--accent)/50 ${done ? 's4-cheer' : 's4-pop-in'}`}
          style={{ width: 'min(36vh, 17rem)', height: 'min(36vh, 17rem)' }}
          data-testid="word-picture"
        >
          <WordPicture word={word} size="100%" />
        </div>
        {done &&
          Array.from({ length: SPARKS }, (_, i) => {
            const a = (i / SPARKS) * Math.PI * 2
            const dist = 150 + (i % 3) * 30
            return (
              <span
                key={`${index}-${i}`}
                className="s4-spark pointer-events-none absolute top-1/2 left-1/2 block rounded-full"
                style={
                  {
                    width: 14 + (i % 3) * 4,
                    height: 14 + (i % 3) * 4,
                    background: SPARK_COLORS[i % SPARK_COLORS.length],
                    '--tx': `${Math.cos(a) * dist}px`,
                    '--ty': `${Math.sin(a) * dist}px`,
                    animationDelay: `${(i % 2) * 0.08}s`,
                  } as CSSProperties
                }
              />
            )
          })}
      </div>

      {/* the word to copy, with the next letter lit up so pre-readers can match its shape */}
      <div
        className="flex gap-[0.15em] rounded-full bg-(--surface) px-8 py-2 text-[clamp(2rem,6vh,3.5rem)] font-extrabold tracking-wider text-(--text) shadow-lg"
        data-testid="word-hint"
        aria-label={word}
      >
        {letters.map((ch, i) => (
          <span
            key={i}
            className={`inline-block ${i === typed && !done ? 's4-breathe rounded-xl bg-(--accent) px-2 text-(--accent-text)' : 'px-2'} ${
              i < typed ? 'text-(--accent)' : i > typed ? 'opacity-50' : ''
            }`}
          >
            {ch.toUpperCase()}
          </span>
        ))}
      </div>

      {/* the blanks */}
      <div ref={blanksRef} className="flex gap-[min(2vw,1.2rem)]" data-testid="blanks">
        {letters.map((ch, i) => {
          const filled = i < typed
          const current = i === typed && !done
          return (
            <div
              key={`${index}-${i}`}
              className={done ? 's4-hop' : undefined}
              style={done ? { animationDelay: `${i * 0.09}s` } : undefined}
            >
              <div
                ref={current ? blankRef : undefined}
                key={filled ? 'filled' : 'empty'}
                data-testid="blank"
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
                {filled ? ch.toUpperCase() : ''}
                {!filled && (
                  <span className="mt-[30%] block h-[8%] w-1/2 rounded-full bg-current opacity-40" aria-hidden="true" />
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
