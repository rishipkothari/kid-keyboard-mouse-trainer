// === LEVEL BREAK ===
// Between levels 1-2 and 2-3: a rest with the full counter on show and three big choices.
// The right arrow (button or keyboard key) goes on to the next level; the round arrow plays this level again;
// the house goes home by way of the treat.
import { useEffect } from 'react'
import { useAudio } from '../audio/useAudio'
import { Sprite } from '../themes/sprites/Sprite'
import type { SpriteName } from '../themes/themes'
import type { Level } from './useDifficulty'

interface Props {
  /** The level just finished */
  level: Level
  goal: number
  counter: SpriteName
  onNext: () => void
  onRepeat: () => void
  onHome: () => void
}

/** Ignore keys for a moment, so a child still typing in a keyboard game doesn't skip the break. */
const KEY_DELAY_MS = 900

function HouseIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 11.5 12 4l9 7.5" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 10v9.5h13V10" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinejoin="round" />
      <rect x="10" y="14" width="4" height="5.5" rx="0.8" fill="currentColor" />
    </svg>
  )
}

function RepeatIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 12a7 7 0 1 1-2.2-5.1L19.5 9.5" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 4.5v5.2h-5.2" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg width="72" height="72" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function LevelBreak({ level, goal, counter, onNext, onRepeat, onHome }: Props) {
  const audio = useAudio()

  useEffect(() => {
    audio.levelUp()
    const opened = performance.now()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' || performance.now() - opened < KEY_DELAY_MS) return
      e.preventDefault()
      onNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [audio, onNext])

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm" data-testid="level-break" data-level={level}>
      <div className="animate-pop flex flex-col items-center gap-6 rounded-[2.5rem] bg-(--surface) px-10 py-8 text-(--text) shadow-2xl">
        <Sprite name="mascot" size={96} animated />
        <h2 className="text-5xl font-extrabold">Level {level} done!</h2>
        <div className="flex flex-wrap justify-center gap-1" aria-hidden="true">
          {Array.from({ length: goal }, (_, i) => (
            <span key={i} className="animate-pop flex items-center justify-center" style={{ animationDelay: `${i * 0.06}s` }} data-awake="true">
              <Sprite name={counter} size={counter === 'balloon' ? 32 : 40} />
            </span>
          ))}
        </div>
        <div className="mt-2 flex items-end gap-10">
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={onHome}
              aria-label="Go home and open your present"
              data-testid="break-home"
              className="flex h-24 w-24 cursor-pointer items-center justify-center rounded-full bg-(--bg)/60 text-(--text) shadow-lg transition hover:scale-110 active:scale-95"
            >
              <HouseIcon />
            </button>
            <span className="text-lg font-bold opacity-80">Home</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={onRepeat}
              aria-label={`Play level ${level} again`}
              data-testid="break-repeat"
              className="flex h-24 w-24 cursor-pointer items-center justify-center rounded-full bg-(--bg)/60 text-(--text) shadow-lg transition hover:scale-110 active:scale-95"
            >
              <RepeatIcon />
            </button>
            <span className="text-lg font-bold opacity-80">Again</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={onNext}
              aria-label={`Play level ${level + 1}`}
              data-testid="break-next"
              className="animate-bob flex h-32 w-32 cursor-pointer items-center justify-center rounded-full bg-(--accent) text-(--accent-text) shadow-xl ring-8 ring-(--accent)/30 transition hover:scale-110 active:scale-95"
            >
              <ArrowIcon />
            </button>
            <span className="text-xl font-extrabold">Level {level + 1}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
