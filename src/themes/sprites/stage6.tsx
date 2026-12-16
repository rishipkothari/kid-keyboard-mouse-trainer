// === SPRITES: Stage 6: Click the Frog / Planet / Animals (clicker), Catch the Leaf / UFO / Animals (drifter) ===
// Per-theme art for this stage's sprite names. Merged into each theme in themes.ts.
// The games use the richer art in ./stage6/ (leaf and planet colors, four farm animals);
// these entries are each theme's default look for <Sprite name="..." />.
import type { SpriteSet } from '../themes'
import { FarmPig, FarmSheep } from './stage6/Farm'
import { ForestFrog, ForestLeaf } from './stage6/Forest'
import { SpacePlanet, SpaceUfo } from './stage6/Space'

export const STAGE6_SPRITES: SpriteSet = {
  forest: { clicker: ForestFrog, drifter: ForestLeaf },
  space: { clicker: SpacePlanet, drifter: SpaceUfo },
  farm: { clicker: FarmPig, drifter: FarmSheep },
}
