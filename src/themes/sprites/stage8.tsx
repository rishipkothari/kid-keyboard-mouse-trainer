// === SPRITES: Stage 8: Arrow Path (treat, obstacle) and Arrow Pick (pickCard) ===
// Per-theme art for this stage's sprite names. Merged into each theme in themes.ts.
import type { SpriteSet } from '../themes'
import { ObstacleArt, PickCardArt, TreatArt } from './stage8/Treats'

export const STAGE8_SPRITES: SpriteSet = {
  forest: { treat: TreatArt, obstacle: ObstacleArt, pickCard: PickCardArt },
  space: { treat: TreatArt, obstacle: ObstacleArt, pickCard: PickCardArt },
  farm: { treat: TreatArt, obstacle: ObstacleArt, pickCard: PickCardArt },
}
