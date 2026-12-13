// === SPRITES: Stage 4 stars (Falling Stars) ===
// Forest glowing leaf-star, space shiny star, farm sun-star. Each one smiles.
import { useId } from 'react'
import type { SpriteProps } from '../../themes'

/** Five-point star path centered on (50, 52). */
function starPath(outer: number, inner: number): string {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`)
  }
  return `M${pts.join(' L')} Z`
}

const BIG_STAR = starPath(44, 20)

function Face({ y = 54, color = '#78350f' }: { y?: number; color?: string }) {
  return (
    <g>
      <circle cx="42" cy={y} r="3.6" fill={color} />
      <circle cx="58" cy={y} r="3.6" fill={color} />
      <circle cx="43.2" cy={y - 1.4} r="1.3" fill="#fff" />
      <circle cx="59.2" cy={y - 1.4} r="1.3" fill="#fff" />
      <path d={`M44 ${y + 7} Q50 ${y + 12} 56 ${y + 7}`} stroke={color} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="36" cy={y + 6} r="3" fill="#fb7185" opacity="0.45" />
      <circle cx="64" cy={y + 6} r="3" fill="#fb7185" opacity="0.45" />
    </g>
  )
}

export function ForestLeafStar({ theme, size, animated }: SpriteProps) {
  const glowId = useId()
  const leafId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.9" />
          <stop offset="60%" stopColor={theme.accent} stopOpacity="0.35" />
          <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={leafId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d9f99d" />
          <stop offset="100%" stopColor={theme.accent} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="52" r="48" fill={`url(#${glowId})`} className={animated ? 'animate-glow' : undefined} />
      {/* five leaves make the star points */}
      {[0, 72, 144, 216, 288].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 50 52)`}>
          <path d="M50 52 Q36 30 50 8 Q64 30 50 52 Z" fill={`url(#${leafId})`} stroke="#3f6212" strokeWidth="1.5" />
          <path d="M50 48 L50 14" stroke="#3f6212" strokeWidth="1.2" opacity="0.6" />
        </g>
      ))}
      <circle cx="50" cy="54" r="15" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
      <Face y={52} color="#3f2d05" />
    </svg>
  )
}

export function SpaceShinyStar({ theme, size, animated }: SpriteProps) {
  const fillId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <linearGradient id={fillId} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      {/* twinkles in the theme color */}
      <g className={animated ? 'animate-glow' : undefined}>
        <path d="M12 16 L14 22 L20 24 L14 26 L12 32 L10 26 L4 24 L10 22 Z" fill={theme.accent} />
        <path d="M86 70 L88 75 L93 77 L88 79 L86 84 L84 79 L79 77 L84 75 Z" fill={theme.accent} />
        <circle cx="88" cy="18" r="2.5" fill="#fff" />
      </g>
      <path d={BIG_STAR} fill={`url(#${fillId})`} stroke="#fde68a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M38 30 Q42 22 48 20" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.8" />
      <Face y={54} />
    </svg>
  )
}

export function FarmSunStar({ theme, size, animated }: SpriteProps) {
  const sunId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={sunId} cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#fbbf24" />
        </radialGradient>
      </defs>
      {/* five fat sun rays make the star points; little rays between */}
      <path d={starPath(47, 30)} fill={theme.accent} stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
      {[36, 108, 180, 252, 324].map((deg) => (
        <path key={deg} d="M50 12 L54 20 L46 20 Z" fill="#fb923c" transform={`rotate(${deg} 50 52)`} />
      ))}
      <circle cx="50" cy="52" r="24" fill={`url(#${sunId})`} stroke="#d97706" strokeWidth="2" />
      <Face y={50} />
    </svg>
  )
}
