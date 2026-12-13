// === SPRITES: Stage 4: Key Critters (critter), Spell the Word, Falling Stars (star) ===
// Per-theme art for this stage's sprite names. Merged into each theme in themes.ts.
import type { SpriteSet } from '../themes'
import { FarmPiglet, ForestBunny, SpaceAlien } from './stage4/Critters'
import { FarmSunStar, ForestLeafStar, SpaceShinyStar } from './stage4/Stars'

export const STAGE4_SPRITES: SpriteSet = {
  forest: { critter: ForestBunny, star: ForestLeafStar },
  space: { critter: SpaceAlien, star: SpaceShinyStar },
  farm: { critter: FarmPiglet, star: FarmSunStar },
}
