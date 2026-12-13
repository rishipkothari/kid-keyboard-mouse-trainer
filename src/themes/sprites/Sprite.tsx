// === SPRITES: lookup by semantic name ===
// Games write <Sprite name="target" />; the current theme decides what it looks like.
import { useTheme } from '../ThemeContext'
import type { SpriteName } from '../themes'
import { StubSprite } from './Stub'

interface Props {
  name: SpriteName
  size?: number
  animated?: boolean
}

export function Sprite({ name, size = 80, animated = false }: Props) {
  const theme = useTheme()
  const Art = theme.sprites[name] ?? StubSprite
  return <Art theme={theme} size={size} animated={animated} />
}
