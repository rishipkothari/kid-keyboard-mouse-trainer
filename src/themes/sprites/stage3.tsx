// === SPRITES: Stage 3: Feed the Monster (monster, food, trash), Catch the Bee (bee, flower) ===
// Per-theme art for this stage's sprite names. Merged into each theme in themes.ts.
// The games use the richer helpers in ./stage3/ (monster moods, food kinds, flower colors);
// these entries are each theme's default look for <Sprite name="..." />.
import type { SpriteSet } from '../themes'
import { FarmFood, ForestFood, SpaceFood, TrashArt } from './stage3/food'
import { BeeArt, FlowerArt } from './stage3/garden'
import { FarmMonster, ForestMonster, SpaceMonster } from './stage3/monster'

export const STAGE3_SPRITES: SpriteSet = {
  forest: { monster: ForestMonster, food: ForestFood, trash: TrashArt, bee: BeeArt, flower: FlowerArt },
  space: { monster: SpaceMonster, food: SpaceFood, trash: TrashArt, bee: BeeArt, flower: FlowerArt },
  farm: { monster: FarmMonster, food: FarmFood, trash: TrashArt, bee: BeeArt, flower: FlowerArt },
}
