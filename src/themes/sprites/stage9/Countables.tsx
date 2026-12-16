// === SPRITES: Stage 9 counting objects (Count and Press) ===
// Forest acorn and mushroom, space star and little planet, farm egg and apple.
// Simple bold shapes with tiny smiling faces, readable at a glance when there are nine of them.
import { useId } from 'react'
import type { SpriteProps } from '../../themes'

function Face({ x = 50, y, gap = 8, r = 3.4, color = '#3b2410' }: { x?: number; y: number; gap?: number; r?: number; color?: string }) {
  return (
    <g>
      <circle cx={x - gap} cy={y} r={r} fill={color} />
      <circle cx={x + gap} cy={y} r={r} fill={color} />
      <circle cx={x - gap + r * 0.35} cy={y - r * 0.4} r={r * 0.36} fill="#fff" />
      <circle cx={x + gap + r * 0.35} cy={y - r * 0.4} r={r * 0.36} fill="#fff" />
      <path d={`M${x - 4.5} ${y + 6} Q${x} ${y + 10.5} ${x + 4.5} ${y + 6}`} stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx={x - gap - 5} cy={y + 6} r="3" fill="#fb7185" opacity="0.5" />
      <circle cx={x + gap + 5} cy={y + 6} r="3" fill="#fb7185" opacity="0.5" />
    </g>
  )
}

export function Acorn({ size, animated }: SpriteProps) {
  const nutId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={nutId} cx="38%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#e0a060" />
          <stop offset="100%" stopColor="#a0581f" />
        </radialGradient>
      </defs>
      {/* nut */}
      <path d="M22 44 Q20 80 50 94 Q80 80 78 44 Z" fill={`url(#${nutId})`} stroke="#6b3410" strokeWidth="2.5" />
      <ellipse cx="36" cy="60" rx="4" ry="9" fill="#fff" opacity="0.25" />
      {/* cap */}
      <path d="M16 46 Q16 22 50 20 Q84 22 84 46 Q50 54 16 46 Z" fill="#7c4a1e" stroke="#4a2a0c" strokeWidth="2.5" />
      <path d="M26 30 L40 46 M38 24 L54 48 M52 22 L66 46 M66 26 L76 40 M30 42 L44 26 M44 46 L60 24 M58 47 L72 30" stroke="#5b3413" strokeWidth="1.6" opacity="0.7" />
      <path d="M50 21 Q52 10 60 6" stroke="#4a2a0c" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Face y={66} />
    </svg>
  )
}

export function Mushroom({ size, animated }: SpriteProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      {/* stem */}
      <path d="M32 52 Q28 90 36 93 L64 93 Q72 90 68 52 Z" fill="#fef3c7" stroke="#a16207" strokeWidth="2.5" />
      {/* cap */}
      <path d="M8 54 Q10 12 50 10 Q90 12 92 54 Q50 64 8 54 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
      <ellipse cx="32" cy="30" rx="7" ry="6" fill="#fff" />
      <ellipse cx="60" cy="24" rx="8" ry="6" fill="#fff" />
      <ellipse cx="76" cy="42" rx="6" ry="5" fill="#fff" />
      <ellipse cx="20" cy="46" rx="5" ry="4" fill="#fff" />
      <ellipse cx="48" cy="44" rx="5" ry="4" fill="#fff" />
      <Face y={70} gap={7} r={3.2} />
    </svg>
  )
}

/** Five-point star path centered on (50, 53). */
function starPath(outer: number, inner: number): string {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(53 + r * Math.sin(a)).toFixed(1)}`)
  }
  return `M${pts.join(' L')} Z`
}
const STAR = starPath(46, 22)

export function CountStar({ size, animated }: SpriteProps) {
  const fillId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#facc15" />
        </linearGradient>
      </defs>
      <path d={STAR} fill={`url(#${fillId})`} stroke="#ca8a04" strokeWidth="3" strokeLinejoin="round" />
      <Face y={54} gap={8} color="#713f12" />
    </svg>
  )
}

export function LittlePlanet({ theme, size, animated }: SpriteProps) {
  const bodyId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={bodyId} cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#2563eb" />
        </radialGradient>
      </defs>
      {/* back of the ring */}
      <path d="M8 58 Q50 30 92 46" stroke={theme.accent} strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx="50" cy="52" r="32" fill={`url(#${bodyId})`} stroke="#1e3a8a" strokeWidth="2.5" />
      <ellipse cx="38" cy="38" rx="8" ry="5" fill="#fff" opacity="0.35" />
      <circle cx="66" cy="66" r="4" fill="#1e40af" opacity="0.35" />
      {/* front of the ring */}
      <path d="M8 58 Q50 78 92 46" stroke={theme.accent} strokeWidth="7" fill="none" strokeLinecap="round" />
      <Face y={48} gap={9} color="#0c1a4a" />
    </svg>
  )
}

export function Egg({ size, animated }: SpriteProps) {
  const shellId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={shellId} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fffdf7" />
          <stop offset="100%" stopColor="#f3dcb4" />
        </radialGradient>
      </defs>
      <path d="M50 6 Q80 8 84 56 Q84 94 50 94 Q16 94 16 56 Q20 8 50 6 Z" fill={`url(#${shellId})`} stroke="#b7894a" strokeWidth="2.5" />
      <ellipse cx="36" cy="32" rx="5" ry="10" fill="#fff" opacity="0.8" />
      <circle cx="66" cy="30" r="2.4" fill="#d9b382" />
      <circle cx="72" cy="40" r="1.8" fill="#d9b382" />
      <Face y={60} gap={9} color="#5b3a14" />
    </svg>
  )
}

export function Apple({ size, animated }: SpriteProps) {
  const skinId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={skinId} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="100%" stopColor="#dc2626" />
        </radialGradient>
      </defs>
      <path d="M50 26 Q30 14 16 32 Q4 56 22 82 Q36 98 50 88 Q64 98 78 82 Q96 56 84 32 Q70 14 50 26 Z" fill={`url(#${skinId})`} stroke="#991b1b" strokeWidth="2.5" />
      <ellipse cx="30" cy="44" rx="5" ry="10" fill="#fff" opacity="0.35" />
      <path d="M50 28 Q50 16 56 8" stroke="#713f12" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M54 16 Q66 4 78 10 Q68 22 54 16 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2" />
      <Face y={58} gap={9} color="#4c0519" />
    </svg>
  )
}
