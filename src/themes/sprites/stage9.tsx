// === SPRITES: Stage 9: Count and Press (countable, countableAlt), Number Code (codeDoor) ===
// Per-theme art for this stage's sprite names. Merged into each theme in themes.ts.
import type { SpriteSet } from '../themes'
import { Acorn, Apple, CountStar, Egg, LittlePlanet, Mushroom } from './stage9/Countables'
import { BarnDoor, RocketHatch, TreehouseDoor } from './stage9/Doors'

export const STAGE9_SPRITES: SpriteSet = {
  forest: { countable: Acorn, countableAlt: Mushroom, codeDoor: TreehouseDoor },
  space: { countable: CountStar, countableAlt: LittlePlanet, codeDoor: RocketHatch },
  farm: { countable: Egg, countableAlt: Apple, codeDoor: BarnDoor },
}
