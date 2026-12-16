// === STAGE 8: a theme sprite that fills its box ===
import { Sprite } from '../../themes/sprites/Sprite'
import type { SpriteName } from '../../themes/themes'

/** A theme sprite stretched to its parent's width and height (the SVG keeps its shape). */
export function SpriteFill({ name }: { name: SpriteName }) {
  return (
    <div className="h-full w-full *:h-full *:w-full">
      <Sprite name={name} size={100} />
    </div>
  )
}
