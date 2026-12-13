// === SPRITES: stub ===
// Placeholder for sprite names a theme has no art for yet: a friendly blob in the accent color.
import type { SpriteProps } from '../themes'

export function StubSprite({ theme, size, animated }: SpriteProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <path d="M50 10 C78 10 90 30 90 54 C90 78 72 90 50 90 C28 90 10 78 10 54 C10 30 22 10 50 10 Z" fill={theme.accent} />
      <circle cx="38" cy="46" r="6" fill={theme.accentText} />
      <circle cx="62" cy="46" r="6" fill={theme.accentText} />
      <circle cx="40" cy="44" r="2" fill="#fff" />
      <circle cx="64" cy="44" r="2" fill="#fff" />
      <path d="M38 64 Q50 74 62 64" stroke={theme.accentText} strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}
