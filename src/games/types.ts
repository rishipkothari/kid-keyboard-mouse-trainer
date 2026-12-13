import type { Level } from '../shared/useDifficulty'

/** What the shell gives every game. Games report outcomes; the shell does scoring, sound and messages. */
export interface GameProps {
  level: Level
  /** The child got one right (a catch, a pop, a correct key). */
  onSuccess: () => void
  /** A miss or wrong try. Optional message overrides the random encouragement. */
  onMiss: (message?: string) => void
  /** True while the round-complete overlay is showing: stop timers and ignore input. */
  paused: boolean
}
