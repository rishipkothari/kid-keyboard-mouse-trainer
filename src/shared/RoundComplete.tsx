// === ROUND COMPLETE ===
// Celebration overlay. Auto-continues after 3 seconds, or on any click.
import { useEffect, useMemo } from 'react'
import { useAudio } from '../audio/useAudio'
import { StarIcon } from './Hud'

const AUTO_DISMISS_MS = 3000
const CONFETTI_COLORS = ['#f87171', '#facc15', '#4ade80', '#60a5fa', '#c084fc', '#fb923c']

interface Props {
  onContinue: () => void
  onHome: () => void
}

export function RoundComplete({ onContinue, onHome }: Props) {
  const audio = useAudio()

  useEffect(() => {
    audio.complete()
    const timer = window.setTimeout(onContinue, AUTO_DISMISS_MS)
    return () => window.clearTimeout(timer)
  }, [audio, onContinue])

  // Random confetti, fixed for the life of the overlay.
  const confetti = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 1.8 + Math.random() * 1.4,
        size: 8 + Math.random() * 10,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: i % 2 === 0,
      })),
    [],
  )

  return (
    <div
      className="absolute inset-0 z-40 flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-black/50 backdrop-blur-sm"
      onClick={onContinue}
      data-testid="round-complete"
    >
      {confetti.map((c, i) => (
        <span
          key={i}
          className="animate-confetti pointer-events-none absolute -top-6"
          style={{
            left: `${c.left}%`,
            width: c.size,
            height: c.size,
            background: c.color,
            borderRadius: c.round ? '50%' : '2px',
            animationDelay: `${c.delay}s`,
            animationDuration: `${c.duration}s`,
          }}
        />
      ))}

      <div className="animate-pop flex flex-col items-center gap-6 rounded-[2.5rem] bg-(--surface) px-14 py-10 text-(--text) shadow-2xl">
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className="animate-bob" style={{ animationDelay: `${i * 0.15}s` }}>
              <StarIcon filled size={64} />
            </span>
          ))}
        </div>
        <h2 className="text-5xl font-extrabold">You did it!</h2>
        <p className="text-xl opacity-80">Click to play again</p>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onHome()
          }}
          className="cursor-pointer rounded-full bg-(--accent) px-8 py-3 text-xl font-bold text-(--accent-text) transition hover:scale-105"
        >
          Home
        </button>
      </div>
    </div>
  )
}
