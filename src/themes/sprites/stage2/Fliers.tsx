// === SPRITES: Stage 2 "target": the friend to follow in Follow the Firefly ===
// Forest: a firefly. Space: a smiling comet. Farm: a butterfly.
import { useId } from 'react'
import type { SpriteProps } from '../../themes'
import './sprites.css'

function Face({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x - r * 1.1} cy={y} r={r} fill="#fff" />
      <circle cx={x + r * 1.1} cy={y} r={r} fill="#fff" />
      <circle cx={x - r * 1.0} cy={y + r * 0.15} r={r * 0.62} fill="#1f2937" />
      <circle cx={x + r * 1.2} cy={y + r * 0.15} r={r * 0.62} fill="#1f2937" />
      <circle cx={x - r * 0.8} cy={y - r * 0.2} r={r * 0.25} fill="#fff" />
      <circle cx={x + r * 1.4} cy={y - r * 0.2} r={r * 0.25} fill="#fff" />
      <path
        d={`M${x - r * 0.8} ${y + r * 1.6} Q${x} ${y + r * 2.4} ${x + r * 0.8} ${y + r * 1.6}`}
        stroke="#1f2937"
        strokeWidth={r * 0.35}
        fill="none"
        strokeLinecap="round"
      />
      <circle cx={x - r * 2.1} cy={y + r * 1.3} r={r * 0.5} fill="#fb7185" opacity="0.55" />
      <circle cx={x + r * 2.1} cy={y + r * 1.3} r={r * 0.5} fill="#fb7185" opacity="0.55" />
    </g>
  )
}

export function ForestFirefly({ theme, size, animated }: SpriteProps) {
  const glowId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="1" />
          <stop offset="40%" stopColor="#fde047" stopOpacity="0.75" />
          <stop offset="75%" stopColor={theme.accent} stopOpacity="0.25" />
          <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="72" r="28" fill={`url(#${glowId})`} className={animated ? 'animate-glow' : undefined} />
      <g className={animated ? 's2-flutter' : undefined}>
        <ellipse cx="30" cy="44" rx="17" ry="11" fill="#e0f2fe" opacity="0.8" transform="rotate(-30 30 44)" />
        <ellipse cx="70" cy="44" rx="17" ry="11" fill="#e0f2fe" opacity="0.8" transform="rotate(30 70 44)" />
      </g>
      <ellipse cx="50" cy="58" rx="15" ry="18" fill="#44403c" />
      <ellipse cx="50" cy="72" rx="13" ry="11" fill="#fde047" />
      <ellipse cx="47" cy="69" rx="5" ry="4" fill="#fefce8" />
      <path d="M44 22 Q38 10 32 10 M56 22 Q62 10 68 10" stroke="#44403c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="10" r="3.5" fill={theme.accent} />
      <circle cx="68" cy="10" r="3.5" fill={theme.accent} />
      <circle cx="50" cy="35" r="16" fill="#57534e" />
      <Face x={50} y={33} r={4.6} />
    </svg>
  )
}

export function SpaceComet({ theme, size, animated }: SpriteProps) {
  const glowId = useId()
  const tailId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="45%" stopColor={theme.accent} stopOpacity="0.6" />
          <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={tailId} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
          <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M48 40 Q22 50 4 92 Q30 70 56 60 Z" fill={`url(#${tailId})`} />
      <path d="M44 48 Q30 66 18 96 Q36 76 54 62 Z" fill={`url(#${tailId})`} opacity="0.7" />
      <circle cx="60" cy="44" r="34" fill={`url(#${glowId})`} className={animated ? 'animate-glow' : undefined} />
      <circle cx="60" cy="44" r="20" fill="#fef3c7" stroke="#fde68a" strokeWidth="3" />
      <Face x={60} y={41} r={4.4} />
      <g className={animated ? 's2-twinkle' : undefined}>
        <path d="M88 14 L90 19 L95 21 L90 23 L88 28 L86 23 L81 21 L86 19 Z" fill="#fff" />
        <path d="M24 22 L25.5 25.5 L29 27 L25.5 28.5 L24 32 L22.5 28.5 L19 27 L22.5 25.5 Z" fill="#fde68a" />
      </g>
    </svg>
  )
}

export function FarmButterfly({ theme, size, animated }: SpriteProps) {
  const glowId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#fff7ed" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#fde68a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="52" r="46" fill={`url(#${glowId})`} className={animated ? 'animate-glow' : undefined} />
      <g className={animated ? 's2-flutter-x' : undefined}>
        <path d="M48 48 C30 18 6 20 10 40 C12 54 30 56 48 52 Z" fill={theme.accent} stroke="#7c2d12" strokeWidth="2" />
        <path d="M52 48 C70 18 94 20 90 40 C88 54 70 56 52 52 Z" fill={theme.accent} stroke="#7c2d12" strokeWidth="2" />
        <path d="M48 54 C30 56 16 70 24 80 C32 88 44 74 49 58 Z" fill="#f472b6" stroke="#7c2d12" strokeWidth="2" />
        <path d="M52 54 C70 56 84 70 76 80 C68 88 56 74 51 58 Z" fill="#f472b6" stroke="#7c2d12" strokeWidth="2" />
        <circle cx="26" cy="38" r="6" fill="#fff7ed" />
        <circle cx="74" cy="38" r="6" fill="#fff7ed" />
        <circle cx="31" cy="72" r="4" fill="#fff7ed" />
        <circle cx="69" cy="72" r="4" fill="#fff7ed" />
      </g>
      <ellipse cx="50" cy="60" rx="5.5" ry="18" fill={theme.text} />
      <path d="M46 32 Q40 18 32 20 M54 32 Q60 18 68 20" stroke={theme.text} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="20" r="3" fill={theme.text} />
      <circle cx="68" cy="20" r="3" fill={theme.text} />
      <circle cx="50" cy="38" r="11" fill={theme.text} />
      <Face x={50} y={37} r={3.2} />
    </svg>
  )
}
