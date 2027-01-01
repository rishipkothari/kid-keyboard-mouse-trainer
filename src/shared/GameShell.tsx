// === GAME SHELL ===
// Wraps every game: HUD, scoring, levels, sounds, messages and the end-of-game treat.
// Each level is `game.goal` successes. Levels 1 and 2 end with a break: go on to the next level, repeat this one,
// or go home by way of the treat (present, bubbles, a sticker). Level 3 ends the game with the treat, and then
// level 3 again or a new game from level 1.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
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
import { promptText, type PromptKey } from '../voice/prompts'
import { useVoiceState, voice } from '../voice/voice'
import { useDifficulty } from './useDifficulty'

/** Long enough to read, and to hear the line */
const MESSAGE_MS = 2400
const LEVEL_MESSAGE_MS = 1600
/** After this many misses in a row, a success gets a line about keeping going. */
const FEW_TRIES = 3
/** Lets the level fanfare play before the words. */
const FANFARE_S = 1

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
  /** Misses since the last success */
  const misses = useRef(0)
  const { canRepeat } = useVoiceState()

  useEffect(() => () => voice.reset(), [])

  // Read through a ref so onSuccess and onMiss stay the same functions for the whole game.
  const live = useRef({ level: difficulty.level, progress: difficulty.progress, spoken: canRepeat })
  useLayoutEffect(() => {
    live.current = { level: difficulty.level, progress: difficulty.progress, spoken: canRepeat }
  })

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

  const onSuccess = useCallback((at?: { x: number; y: number }, line?: readonly PromptKey[]) => {
    const rect = mainRef.current?.getBoundingClientRect()
    if (rect) {
      burstId.current += 1
      const id = burstId.current
      const x = at ? at.x - rect.left : rect.width / 2
      const y = at ? at.y - rect.top : rect.height / 2
      setBursts((list) => [...list.slice(-5), { id, x, y }])
      window.setTimeout(() => setBursts((list) => list.filter((b) => b.id !== id)), BURST_MS)
    }
    const { level, progress, spoken } = live.current
    const first = progress === 0
    const tries = misses.current
    const outcome = recordSuccess()
    if (!outcome) return
    misses.current = 0
    if (outcome === 'complete') {
      setMessage(null)
      onComplete() // the treat plays its own celebration
      if (spoken) voice.comment(['all-levels-done'], FANFARE_S)
    } else if (outcome === 'levelDone') {
      setMessage(null)
      setOnBreak(true) // the break plays its own fanfare
      if (spoken) voice.comment([level === 1 ? 'level-1-done' : 'level-2-done'], FANFARE_S)
    } else {
      // Words only now and then: after several misses, and on a level's first success. The rest is sparks and a chime.
      audio.success()
      const words: readonly PromptKey[] | undefined = tries >= FEW_TRIES ? ['took-a-few-tries'] : first ? line : undefined
      if (words) show(promptText(words), 'success')
      else setMessage(null)
      if (words && spoken) voice.comment(words)
    }
  }, [audio, onComplete, recordSuccess, show])

  const onMiss = useCallback(
    (line: readonly PromptKey[] | string) => {
      audio.miss()
      misses.current += 1
      if (typeof line === 'string') return show(line, 'encourage')
      show(promptText(line), 'encourage')
      voice.commentIfQuiet(line)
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
    if (canRepeat) voice.comment(['all-done-for-now'], FANFARE_S)
  }, [canRepeat, onComplete])

  const playAgain = useCallback(() => {
    restart()
    setMessage(null)
    setRound((r) => r + 1)
    onContinue()
  }, [onContinue, restart])

  const Game = game.component
  const paused = completed || onBreak || themeMenu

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
        voice={canRepeat}
        canRepeat={canRepeat && !paused}
        themeMenu={themeMenu}
        onThemeMenu={setThemeMenu}
        onChooseTheme={onChooseTheme}
      />
      <main ref={mainRef} className="relative flex-1 overflow-hidden">
        <Scenery />
        {/* key={round} gives each new game a fresh board. */}
        <Game key={round} level={difficulty.level} onSuccess={onSuccess} onMiss={onMiss} paused={paused} />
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
