// === GAME SHELL ===
// Wraps every game: HUD, scoring, levels, sounds, messages and the end-of-game treat.
// Each level is `game.goal` successes. Levels 1 and 2 end with a "Level N!" banner and an empty counter;
// level 3 ends the game with the treat. Playing again starts over at level 1.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAudio } from '../audio/useAudio'
import { gameTitle, type GameDef } from '../games/registry'
import { Scenery } from '../themes/Scenery'
import { useTheme } from '../themes/ThemeContext'
import { Celebration } from './Celebration'
import { Feedback, type FeedbackMessage } from './Feedback'
import { Hud } from './Hud'
import { ENCOURAGEMENT, SUCCESS, pick, useDifficulty } from './useDifficulty'

const MESSAGE_MS = 1200
const LEVEL_MESSAGE_MS = 1600

interface Props {
  game: GameDef
  /** True while the end-of-game treat shows */
  completed: boolean
  onComplete: () => void
  onContinue: () => void
  onHome: () => void
}

export function GameShell({ game, completed, onComplete, onContinue, onHome }: Props) {
  const audio = useAudio()
  const theme = useTheme()
  const difficulty = useDifficulty(game.goal)
  const { recordSuccess, restart } = difficulty
  const [round, setRound] = useState(0)
  const [message, setMessage] = useState<FeedbackMessage | null>(null)
  const messageId = useRef(0)

  const show = useCallback((text: string, kind: FeedbackMessage['kind']) => {
    messageId.current += 1
    setMessage({ id: messageId.current, text, kind })
  }, [])

  // Clear each message after a moment.
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(
      () => setMessage((m) => (m?.id === message.id ? null : m)),
      message.kind === 'level' ? LEVEL_MESSAGE_MS : MESSAGE_MS,
    )
    return () => window.clearTimeout(timer)
  }, [message])

  const onSuccess = useCallback(() => {
    const outcome = recordSuccess()
    if (outcome === 'complete') {
      setMessage(null)
      onComplete() // the treat plays its own celebration
    } else if (outcome === 'levelUp') {
      audio.levelUp()
      show(`Level ${difficulty.level + 1}!`, 'level')
    } else if (outcome === 'progress') {
      audio.success()
      show(pick(SUCCESS), 'success')
    }
  }, [audio, difficulty.level, onComplete, recordSuccess, show])

  const onMiss = useCallback(
    (text?: string) => {
      audio.miss()
      show(text ?? pick(ENCOURAGEMENT), 'encourage')
    },
    [audio, show],
  )

  const playAgain = useCallback(() => {
    restart()
    setMessage(null)
    setRound((r) => r + 1)
    onContinue()
  }, [onContinue, restart])

  const Game = game.component

  return (
    <div className="relative flex h-full flex-col">
      <Hud
        title={gameTitle(game, theme.name)}
        level={difficulty.level}
        progress={difficulty.progress}
        goal={game.goal}
        counter={game.counter}
        total={(difficulty.level - 1) * game.goal + difficulty.progress}
        onBack={onHome}
      />
      <main className="relative flex-1 overflow-hidden">
        <Scenery />
        {/* key={round} gives each new game a fresh board. */}
        <Game key={round} level={difficulty.level} onSuccess={onSuccess} onMiss={onMiss} paused={completed} />
        <Feedback message={message} />
        {completed && <Celebration object={game.counter} onPlayAgain={playAgain} onHome={onHome} />}
      </main>
    </div>
  )
}
