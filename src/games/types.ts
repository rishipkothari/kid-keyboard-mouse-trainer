import type { Level } from '../shared/useDifficulty'
import type { PromptKey } from '../voice/prompts'

/** What the shell gives every game. Games report outcomes; the shell does scoring, sound and messages. */
export interface GameProps {
  level: Level
  /**
   * The child got one right (a catch, a pop, a correct key). Pass where it happened, in page
   * coordinates (like a pointer event's clientX/clientY, or a target's getBoundingClientRect center),
   * and the shell bursts sparks there; without it the burst shows in the middle of the play area.
   * `line` says what the child did ("You picked the owl"). The shell uses it only now and then, so it can be
   * passed every time.
   */
  onSuccess: (at?: { x: number; y: number }, line?: readonly PromptKey[]) => void
  /** A miss or wrong try: what happened and what to look for, as prompt keys (spoken and shown) or plain text (shown). */
  onMiss: (line: readonly PromptKey[] | string) => void
  /** True while the round-complete overlay is showing: stop timers and ignore input. */
  paused: boolean
}
