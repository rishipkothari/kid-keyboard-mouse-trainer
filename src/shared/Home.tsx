// === HOME SCREEN ===
// Title, theme switcher and the grid of 8 game cards.
import { useAudio } from '../audio/useAudio'
import { GAMES, type GameId } from '../games/registry'
import { useTheme } from '../themes/ThemeContext'
import { Sprite } from '../themes/sprites/Sprite'
import { GameIcon } from './GameIcon'

interface Props {
  onPlay: (id: GameId) => void
  onNextTheme: () => void
}

function DeviceBadge({ device }: { device: 'mouse' | 'keyboard' }) {
  return (
    <span className="flex items-center gap-1 rounded-full bg-(--bg)/40 px-3 py-1 text-sm font-bold">
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        {device === 'mouse' ? (
          <>
            <rect x="6" y="3" width="12" height="18" rx="6" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M12 3 V10" stroke="currentColor" strokeWidth="2" />
          </>
        ) : (
          <>
            <rect x="2" y="6" width="20" height="12" rx="2" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M6 10h1M10 10h1M14 10h1M18 10h0M7 14h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
      </svg>
      {device === 'mouse' ? 'Mouse' : 'Keyboard'}
    </span>
  )
}

export function Home({ onPlay, onNextTheme }: Props) {
  const theme = useTheme()
  const audio = useAudio()

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col gap-8 px-6 py-8">
      <header className="flex items-center gap-4">
        <Sprite name="mascot" size={72} animated />
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">Kids Computer Skills</h1>
          <p className="text-lg opacity-80">Pick a game to play!</p>
        </div>
        <button
          type="button"
          onClick={onNextTheme}
          data-testid="theme-switcher"
          className="ml-auto flex cursor-pointer items-center gap-2 self-start rounded-full bg-(--surface) py-1.5 pr-5 pl-2 text-lg font-bold shadow-md transition hover:scale-105"
          aria-label={`Theme: ${theme.label}. Click to change.`}
        >
          <Sprite name="mascot" size={36} />
          {theme.label}
        </button>
      </header>

      <ul className="grid grid-cols-2 gap-5 md:grid-cols-4" data-testid="game-grid">
        {GAMES.map((game, i) => (
          <li key={game.id}>
            <button
              type="button"
              onClick={() => onPlay(game.id)}
              onMouseEnter={audio.hover}
              data-testid={`card-${game.id}`}
              className="flex h-full w-full cursor-pointer flex-col items-center gap-2 rounded-3xl bg-(--surface) p-5 text-center shadow-lg transition hover:-translate-y-1 hover:scale-105 hover:shadow-2xl"
            >
              <span className="self-start text-sm font-extrabold opacity-60">{i + 1}</span>
              <GameIcon id={game.id} size={88} />
              <span className="text-xl leading-tight font-extrabold">{game.title}</span>
              <span className="opacity-75">{game.skill}</span>
              <DeviceBadge device={game.device} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
