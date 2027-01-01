// === DIFFICULTY ===
// Shared by every game: 3 levels, each one a fixed number of successes (the game's goal).
// Finishing level 1 or 2 pauses for a break (the counter stays full) until nextLevel() moves up and
// empties it; finishing level 3 ends the game with a treat.
// Misses never reset progress or lower the level.
import { useCallback, useRef, useState } from 'react'

export type Level = 1 | 2 | 3

export const MAX_LEVEL: Level = 3

export const ENCOURAGEMENT = ["Try again!", "You've got this!", 'Almost!', 'Keep going!', 'So close!'] as const
export const SUCCESS = ['Great job!', 'Awesome!', 'You did it!', 'Woohoo!', 'Perfect!'] as const

export function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)]
}

export interface LevelState {
  level: Level
  /** Successes so far at the current level, 0 to goal. */
  progress: number
}

/** What a success did: counted one, finished level 1 or 2 (a break comes next), or finished level 3. */
export type Outcome = 'progress' | 'levelDone' | 'complete'

/** Pure step function, kept separate so it's easy to test or reuse. */
export function applySuccess(state: LevelState, goal: number): { next: LevelState; outcome: Outcome } {
  const progress = state.progress + 1
  if (progress < goal) return { next: { ...state, progress }, outcome: 'progress' }
  return { next: { ...state, progress }, outcome: state.level < MAX_LEVEL ? 'levelDone' : 'complete' }
}

export interface Difficulty extends LevelState {
  /** Records a success and says what it did. Ignored (returns null) while the level is full. */
  recordSuccess: () => Outcome | null
  /** After a break: up one level with an empty counter. */
  nextLevel: () => void
  /** The same level again with an empty counter. */
  repeatLevel: () => void
  /** Back to level 1 with an empty counter, for a new game. */
  restart: () => void
}

const START: LevelState = { level: 1, progress: 0 }

export function useDifficulty(goal: number): Difficulty {
  // The ref is the source of truth so several events in one frame all count.
  const stateRef = useRef<LevelState>(START)
  const [state, setState] = useState<LevelState>(START)

  const recordSuccess = useCallback(() => {
    const s = stateRef.current
    if (s.progress >= goal) return null
    const { next, outcome } = applySuccess(s, goal)
    stateRef.current = next
    setState(next)
    return outcome
  }, [goal])

  const nextLevel = useCallback(() => {
    const s = stateRef.current
    if (s.level >= MAX_LEVEL) return
    const next: LevelState = { level: (s.level + 1) as Level, progress: 0 }
    stateRef.current = next
    setState(next)
  }, [])

  const repeatLevel = useCallback(() => {
    const next: LevelState = { ...stateRef.current, progress: 0 }
    stateRef.current = next
    setState(next)
  }, [])

  const restart = useCallback(() => {
    stateRef.current = START
    setState(START)
  }, [])

  return { ...state, recordSuccess, nextLevel, repeatLevel, restart }
}
