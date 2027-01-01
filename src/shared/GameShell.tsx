// === GAME SHELL ===
// Wraps every game: HUD, scoring, levels, sounds, messages and the end-of-game treat.
// Each level is `game.goal` successes. Levels 1 and 2 end with a break: go on to the next level, repeat this one,
// or go home by way of the treat (present, bubbles, a sticker). Level 3 ends the game with the treat, and then
// level 3 again or a new game from level 1.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAudio } from '../audio/useAudio'
import { gameTitle, type GameDef } from '../games/registry'
import { Scenery } from '../themes/Scenery'
import { useTheme } from '../themes/ThemeContext'
import type { ThemeName } from '../themes/themes'
import { Celebration } from './Celebration'
import { Feedback, type FeedbackMessage } from './Feedback'
import { Hud } from './Hud'
import { LevelBreak } from './LevelBreak'
import { BURST_MS, SuccessBursts, type BurstAt } from './SuccessBurst'
import { ENCOURAGEMENT, SUCCESS, pick, useDifficulty } from './useDifficulty'

const MESSAGE_MS = 1200
const LEVEL_MESSAGE_MS = 1600

interface Props {
  game: GameDef
  /** True while the treat shows (App's 'complete' screen) */
  completed: boolean
  onComplete: () => void
  onContinue: () => void
  onHome: () => void
  onChooseTheme: (name: ThemeName) => void
}

export function GameShell({ game, completed, onComplete, onContinue, onHome, onChooseTheme }: Props) {
  const audio = useAudio()
  const theme = useTheme()
  const difficulty = useDifficulty(game.goal)
  const { recordSuccess, nextLevel, repeatLevel, restart } = difficulty
  const [round, setRound] = useState(0)
  /** A finished level 1 or 2 waiting for the child's choice */
  const [onBreak, setOnBreak] = useState(false)
  /** The treat came from the break's home button, so it ends at home rather than offering a new game */
  const [leaving, setLeaving] = useState(false)
  /** The game waits while the theme menu is open */
  const [themeMenu, setThemeMenu] = useState(false)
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

  const mainRef = useRef<HTMLElement>(null)
  const [bursts, setBursts] = useState<BurstAt[]>([])
  const burstId = useRef(0)

  const onSuccess = useCallback((at?: { x: number; y: number }) => {
    const rect = mainRef.current?.getBoundingClientRect()
    if (rect) {
      burstId.current += 1
      const id = burstId.current
      const x = at ? at.x - rect.left : rect.width / 2
      const y = at ? at.y - rect.top : rect.height / 2
      setBursts((list) => [...list.slice(-5), { id, x, y }])
      window.setTimeout(() => setBursts((list) => list.filter((b) => b.id !== id)), BURST_MS)
    }
    const outcome = recordSuccess()
    if (outcome === 'complete') {
      setMessage(null)
      onComplete() // the treat plays its own celebration
    } else if (outcome === 'levelDone') {
      setMessage(null)
      setOnBreak(true) // the break plays its own fanfare
    } else if (outcome === 'progress') {
      audio.success()
      show(pick(SUCCESS), 'success')
    }
  }, [audio, onComplete, recordSuccess, show])

  const onMiss = useCallback(
    (text?: string) => {
      audio.miss()
      show(text ?? pick(ENCOURAGEMENT), 'encourage')
    },
    [audio, show],
  )

  const continueToNext = useCallback(() => {
    setOnBreak(false)
    nextLevel()
    show(`Level ${difficulty.level + 1}!`, 'level')
  }, [difficulty.level, nextLevel, show])

  /** The level just finished, again, on a fresh board: from the break or after the treat. */
  const repeat = useCallback(() => {
    setOnBreak(false)
    repeatLevel()
    setRound((r) => r + 1)
    onContinue()
    show(`Level ${difficulty.level} again!`, 'level')
  }, [difficulty.level, onContinue, repeatLevel, show])

  const homeWithTreat = useCallback(() => {
    setOnBreak(false)
    setLeaving(true)
    onComplete()
  }, [onComplete])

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
        themeMenu={themeMenu}
        onThemeMenu={setThemeMenu}
        onChooseTheme={onChooseTheme}
      />
      <main ref={mainRef} className="relative flex-1 overflow-hidden">
        <Scenery />
        {/* key={round} gives each new game a fresh board. */}
        <Game key={round} level={difficulty.level} onSuccess={onSuccess} onMiss={onMiss} paused={completed || onBreak || themeMenu} />
        <SuccessBursts bursts={bursts} />
        <Feedback message={message} />
        {onBreak && !completed && (
          <LevelBreak level={difficulty.level} goal={game.goal} counter={game.counter} onNext={continueToNext} onRepeat={repeat} onHome={homeWithTreat} />
        )}
        {completed && (
          <Celebration
            object={game.counter}
            onRepeat={leaving ? undefined : repeat}
            onPlayAgain={leaving ? undefined : playAgain}
            onHome={onHome}
          />
        )}
      </main>
    </div>
  )
}
