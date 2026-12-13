// === SPRITES: theme mascots ===
// Each theme's mascot, also used as its default "target" until the games add their own art.
import { useId } from 'react'
import type { SpriteProps } from '../themes'

export function Firefly({ theme, size, animated }: SpriteProps) {
  const glowId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="1" />
          <stop offset="45%" stopColor={theme.accent} stopOpacity="0.7" />
          <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="66" r="30" fill={`url(#${glowId})`} className={animated ? 'animate-glow' : undefined} />
      <ellipse cx="34" cy="38" rx="16" ry="10" fill="#e0f2fe" opacity="0.75" transform="rotate(-25 34 38)" />
      <ellipse cx="66" cy="38" rx="16" ry="10" fill="#e0f2fe" opacity="0.75" transform="rotate(25 66 38)" />
      <ellipse cx="50" cy="52" rx="12" ry="18" fill="#3f3f46" />
      <ellipse cx="50" cy="66" rx="10" ry="9" fill="#fde047" />
      <circle cx="50" cy="32" r="10" fill="#27272a" />
      <circle cx="46" cy="30" r="2.5" fill="#fff" />
      <circle cx="54" cy="30" r="2.5" fill="#fff" />
      <path d="M45 24 Q40 14 36 14 M55 24 Q60 14 64 14" stroke="#27272a" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function Rocket({ theme, size, animated }: SpriteProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <path d="M42 74 Q50 96 58 74 Z" fill="#fb923c" className={animated ? 'animate-flicker' : undefined} />
      <path d="M45 74 Q50 88 55 74 Z" fill="#fde047" />
      <path d="M36 60 L26 76 L40 72 Z" fill={theme.accent} />
      <path d="M64 60 L74 76 L60 72 Z" fill={theme.accent} />
      <path d="M50 8 Q70 28 64 74 L36 74 Q30 28 50 8 Z" fill="#e5e7eb" />
      <path d="M50 8 Q60 18 63 30 L37 30 Q40 18 50 8 Z" fill={theme.accent} />
      <circle cx="50" cy="46" r="9" fill="#38bdf8" stroke="#64748b" strokeWidth="3" />
      <circle cx="47" cy="43" r="2.5" fill="#fff" opacity="0.8" />
    </svg>
  )
}

export function Chick({ theme, size, animated }: SpriteProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <path d="M40 84 L36 94 M40 84 L44 94 M60 84 L56 94 M60 84 L64 94" stroke={theme.accent} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="50" cy="62" rx="30" ry="24" fill="#fde047" />
      <circle cx="50" cy="36" r="20" fill="#fde047" />
      <path d="M28 60 Q18 54 22 66 Q26 72 34 66 Z" fill="#facc15" />
      <path d="M72 60 Q82 54 78 66 Q74 72 66 66 Z" fill="#facc15" />
      <path d="M46 16 Q50 6 54 16" stroke="#facc15" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="43" cy="34" r="3.5" fill="#1f2937" />
      <circle cx="57" cy="34" r="3.5" fill="#1f2937" />
      <circle cx="44" cy="33" r="1.2" fill="#fff" />
      <circle cx="58" cy="33" r="1.2" fill="#fff" />
      <path d="M45 42 L55 42 L50 49 Z" fill={theme.accent} />
      <circle cx="38" cy="42" r="3" fill="#fb7185" opacity="0.5" />
      <circle cx="62" cy="42" r="3" fill="#fb7185" opacity="0.5" />
    </svg>
  )
}
