// === DIFFICULTY ===
// Shared by every game: 3 levels, advance after 5 successes in a row, never retreat.
import { useCallback, useRef, useState } from 'react'

export type Level = 1 | 2 | 3

export const MAX_LEVEL: Level = 3
export const STREAK_TO_ADVANCE = 5
export const MAX_STARS = 5

export const ENCOURAGEMENT = ["Try again!", "You've got this!", 'Almost!', 'Keep going!', 'So close!'] as const
export const SUCCESS = ['Great job!', 'Awesome!', 'You did it!', 'Woohoo!', 'Perfect!'] as const

export function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)]
}

interface DifficultyState {
  level: Level
  /** Successes in a row across the whole session; drives the stars. */
  streak: number
  /** Successes in a row at the current level; drives level-ups. */
  levelStreak: number
}

export interface Difficulty {
  level: Level
  streak: number
  /** Filled stars in the HUD, 0 to 5, earned by streak. */
  stars: number
  /** Records a success. Returns the new level if it moved the child up, else null. */
  recordSuccess: () => Level | null
  /** Records a miss: resets the streak, never lowers the level. */
  recordMiss: () => void
}

/** Pure step function, kept separate so it's easy to test or reuse. */
export function applySuccess(state: DifficultyState): { next: DifficultyState; leveledUp: boolean } {
  const streak = state.streak + 1
  const levelStreak = state.levelStreak + 1
  if (levelStreak >= STREAK_TO_ADVANCE && state.level < MAX_LEVEL) {
    return { next: { level: (state.level + 1) as Level, streak, levelStreak: 0 }, leveledUp: true }
  }
  return { next: { ...state, streak, levelStreak }, leveledUp: false }
}

export function useDifficulty(startLevel: Level = 1): Difficulty {
  // The ref is the source of truth so several events in one frame all count.
  const stateRef = useRef<DifficultyState>({ level: startLevel, streak: 0, levelStreak: 0 })
  const [state, setState] = useState<DifficultyState>(stateRef.current)

  const recordSuccess = useCallback(() => {
    const { next, leveledUp } = applySuccess(stateRef.current)
    stateRef.current = next
    setState(next)
    return leveledUp ? next.level : null
  }, [])

  const recordMiss = useCallback(() => {
    const next = { ...stateRef.current, streak: 0, levelStreak: 0 }
    stateRef.current = next
    setState(next)
  }, [])

  return {
    level: state.level,
    streak: state.streak,
    stars: Math.min(MAX_STARS, state.streak),
    recordSuccess,
    recordMiss,
  }
}
