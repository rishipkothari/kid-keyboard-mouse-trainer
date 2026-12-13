// === GAME SHELL ===
// Wraps every game: HUD, scoring, difficulty, sounds, messages and the round-complete overlay.
// The level carries over between rounds of the same game; leaving to home resets it.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAudio } from '../audio/useAudio'
import type { GameDef } from '../games/registry'
import { Feedback, type FeedbackMessage } from './Feedback'
import { Hud } from './Hud'
import { RoundComplete } from './RoundComplete'
import { ENCOURAGEMENT, SUCCESS, pick, useDifficulty } from './useDifficulty'

const MESSAGE_MS = 1200
const LEVEL_MESSAGE_MS = 1600

interface Props {
  game: GameDef
  /** True while the round-complete overlay shows */
  completed: boolean
  onComplete: () => void
  onContinue: () => void
  onHome: () => void
}

export function GameShell({ game, completed, onComplete, onContinue, onHome }: Props) {
  const audio = useAudio()
  const difficulty = useDifficulty()
  const { recordSuccess, recordMiss } = difficulty
  const [round, setRound] = useState(0)
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)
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
    if (progressRef.current >= game.goal) return
    progressRef.current += 1
    setProgress(progressRef.current)

    const newLevel = recordSuccess()
    const finished = progressRef.current >= game.goal
    if (finished) {
      onComplete() // the overlay plays the big celebration
    } else if (newLevel) {
      audio.levelUp()
    } else {
      audio.success()
    }
    if (newLevel) {
      show(`Level ${newLevel}!`, 'level')
    } else if (!finished) {
      show(pick(SUCCESS), 'success')
    }
  }, [audio, game.goal, onComplete, recordSuccess, show])

  const onMiss = useCallback(
    (text?: string) => {
      recordMiss()
      audio.miss()
      show(text ?? pick(ENCOURAGEMENT), 'encourage')
    },
    [audio, recordMiss, show],
  )

  const handleContinue = useCallback(() => {
    progressRef.current = 0
    setProgress(0)
    setMessage(null)
    setRound((r) => r + 1)
    onContinue()
  }, [onContinue])

  const Game = game.component

  return (
    <div className="relative flex h-full flex-col">
      <Hud
        title={game.title}
        level={difficulty.level}
        stars={difficulty.stars}
        progress={progress}
        goal={game.goal}
        onBack={onHome}
      />
      <main className="relative flex-1 overflow-hidden">
        {/* key={round} gives each round a fresh game; the level lives here, so it carries over. */}
        <Game key={round} level={difficulty.level} onSuccess={onSuccess} onMiss={onMiss} paused={completed} />
        <Feedback message={message} />
        {completed && <RoundComplete onContinue={handleContinue} onHome={onHome} />}
      </main>
    </div>
  )
}
