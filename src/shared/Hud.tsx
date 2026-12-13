// === HUD ===
// The strip across the top of every game: back, title, stars, level, round progress.
import { MAX_STARS, type Level } from './useDifficulty'

interface Props {
  title: string
  level: Level
  stars: number
  progress: number
  goal: number
  onBack: () => void
}

export function StarIcon({ filled, size = 32 }: { filled: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8z"
        fill={filled ? '#facc15' : 'none'}
        stroke={filled ? '#eab308' : 'currentColor'}
        strokeOpacity={filled ? 1 : 0.4}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Hud({ title, level, stars, progress, goal, onBack }: Props) {
  return (
    <header className="relative z-20 flex items-center gap-4 bg-(--surface)/90 px-4 py-3 text-(--text) shadow-md">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to home"
        data-testid="back-button"
        className="flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-(--accent) text-(--accent-text) transition hover:scale-110 active:scale-95"
      >
        <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <h1 className="truncate text-2xl font-extrabold sm:text-3xl" data-testid="game-title">
        {title}
      </h1>

      <div className="ml-auto flex items-center gap-4">
        <div className="text-xl font-bold tabular-nums" data-testid="progress" aria-label={`${progress} of ${goal}`}>
          {progress} / {goal}
        </div>
        <div className="hidden gap-0.5 sm:flex" data-testid="stars" data-stars={stars}>
          {Array.from({ length: MAX_STARS }, (_, i) => (
            <StarIcon key={i} filled={i < stars} />
          ))}
        </div>
        <div
          className="rounded-full bg-(--accent) px-4 py-2 text-lg font-extrabold text-(--accent-text)"
          data-testid="level-badge"
          data-level={level}
        >
          Level {level}
        </div>
      </div>
    </header>
  )
}
