// === SPRITES: Stage 2: Follow the Firefly (target), the balloon (stickers and treats), Wake the Animal (animal) ===
// Per-theme art for this stage's sprite names. Merged into each theme in themes.ts.
// The art lives in ./stage2/: fliers (target), balloons and sleepy animals.
import type { SpriteSet } from '../themes'
import { FarmPiglet, ForestOwl, SpaceAlien } from './stage2/Animals'
import { FarmBalloon, ForestBalloon, SpaceBalloon } from './stage2/Balloons'
import { FarmButterfly, ForestFirefly, SpaceComet } from './stage2/Fliers'

export const STAGE2_SPRITES: SpriteSet = {
  forest: { target: ForestFirefly, balloon: ForestBalloon, animal: ForestOwl },
  space: { target: SpaceComet, balloon: SpaceBalloon, animal: SpaceAlien },
  farm: { target: FarmButterfly, balloon: FarmBalloon, animal: FarmPiglet },
}
