// === HUD ===
// The strip across the top of every game: back, title, the level's counter, level badge, theme menu.
// The counter is one of the game's own objects per success (fireflies, comets, balloons...):
// a faint shadow for each one still to get, filled in as the child scores. It empties at each new level.
import { useTheme } from '../themes/ThemeContext'
import { Sprite } from '../themes/sprites/Sprite'
import type { SpriteName, ThemeName } from '../themes/themes'
import type { Level } from './useDifficulty'
import { shadowStyle } from './stickers'
import { SpeakerIcon, VoiceIcon } from './icons'
import { ThemeMenu } from './ThemeMenu'
import { useVoiceState, voice } from '../voice/voice'

interface Props {
  title: string
  level: Level
  progress: number
  goal: number
  counter: SpriteName
  /** Successes so far this game, across levels (for tests) */
  total: number
  onBack: () => void
  /** This game has spoken lines */
  voice: boolean
  /** The instruction can be said again now */
  canRepeat: boolean
  themeMenu: boolean
  onThemeMenu: (open: boolean) => void
  onChooseTheme: (name: ThemeName) => void
}

const ICON = 30

/** Say the instruction again, and turn the voice on or off. */
function VoiceButtons({ canRepeat }: { canRepeat: boolean }) {
  const { on } = useVoiceState()
  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.blur() // so the keyboard goes back to the game
          voice.repeat()
        }}
        disabled={!on || !canRepeat}
        aria-label="Say it again"
        data-testid="voice-repeat"
        className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-(--accent) text-(--accent-text) transition enabled:hover:scale-110 enabled:active:scale-95 disabled:opacity-35"
      >
        <SpeakerIcon />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.blur()
          voice.toggle()
        }}
        aria-label={on ? 'Turn the voice off' : 'Turn the voice on'}
        aria-pressed={on}
        data-testid="voice-toggle"
        className={`flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-(--bg)/60 transition hover:scale-110 active:scale-95 ${on ? '' : 'opacity-60'}`}
      >
        <VoiceIcon on={on} />
      </button>
    </div>
  )
}

function Counter({ progress, goal, counter, total }: Pick<Props, 'progress' | 'goal' | 'counter' | 'total'>) {
  const theme = useTheme()
  return (
    <div
      className="flex items-center lg:gap-1"
      data-testid="progress"
      data-progress={progress}
      data-goal={goal}
      data-total={total}
      role="img"
      aria-label={`${progress} of ${goal}`}
    >
      {/* Read by screen readers and tests; the pictures are the visible counter. */}
      <span className="sr-only">
        {progress} / {goal}
      </span>
      {Array.from({ length: goal }, (_, i) => {
        const filled = i < progress
        return (
          <span
            key={`${i}-${filled}`}
            className={`flex items-center justify-center ${filled ? 'animate-pop' : ''}`}
            style={{ width: ICON, height: ICON + 6, ...(filled ? {} : shadowStyle(theme)) }}
            data-testid="counter-slot"
            data-filled={filled}
          >
            <span data-awake="true" className="flex items-center justify-center">
              <Sprite name={counter} size={counter === 'balloon' ? ICON * 0.8 : ICON} />
            </span>
          </span>
        )
      })}
    </div>
  )
}

export function Hud({ title, level, progress, goal, counter, total, onBack, voice: spoken, canRepeat, themeMenu, onThemeMenu, onChooseTheme }: Props) {
  return (
    <header className="relative z-50 flex flex-wrap items-center gap-x-4 gap-y-2 bg-(--surface)/90 px-4 py-3 text-(--text) shadow-md">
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

      <h1 className="min-w-0 flex-1 truncate text-2xl font-extrabold lg:text-3xl" data-testid="game-title">
        {title}
      </h1>

      <div className="ml-auto flex items-center gap-2 lg:gap-4">
        <Counter progress={progress} goal={goal} counter={counter} total={total} />
        <div
          className="shrink-0 rounded-full bg-(--accent) px-4 py-2 text-lg font-extrabold text-(--accent-text)"
          data-testid="level-badge"
          data-level={level}
        >
          Level {level}
        </div>
        {spoken && <VoiceButtons canRepeat={canRepeat} />}
        <ThemeMenu open={themeMenu} onOpen={onThemeMenu} onChoose={onChooseTheme} />
      </div>
    </header>
  )
}
