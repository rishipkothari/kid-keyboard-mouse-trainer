import type { Level } from '../shared/useDifficulty'

/** What the shell gives every game. Games report outcomes; the shell does scoring, sound and messages. */
export interface GameProps {
  level: Level
  /**
   * The child got one right (a catch, a pop, a correct key). Pass where it happened, in page
   * coordinates (like a pointer event's clientX/clientY, or a target's getBoundingClientRect center),
   * and the shell bursts sparks there; without it the burst shows in the middle of the play area.
   */
  onSuccess: (at?: { x: number; y: number }) => void
  /** A miss or wrong try. Optional message overrides the random encouragement. */
  onMiss: (message?: string) => void
  /** True while the round-complete overlay is showing: stop timers and ignore input. */
  paused: boolean
}
