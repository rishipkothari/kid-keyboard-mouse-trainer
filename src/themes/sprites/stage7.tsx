// === SPRITES: Stage 7: Letter Drops (drop), Peekaboo Keys (peeker) ===
// Per-theme art for this stage's sprite names. Merged into each theme in themes.ts.
import type { SpriteSet } from '../themes'
import { FarmApple, ForestLeaf, SpaceMeteor } from './stage7/Drops'
import { PeekAlien, PeekBunny, PeekChick } from './stage7/Peekers'

export const STAGE7_SPRITES: SpriteSet = {
  forest: { drop: ForestLeaf, peeker: PeekBunny },
  space: { drop: SpaceMeteor, peeker: PeekAlien },
  farm: { drop: FarmApple, peeker: PeekChick },
}
