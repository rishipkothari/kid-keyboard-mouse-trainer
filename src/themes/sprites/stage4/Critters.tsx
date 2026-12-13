// === SPRITES: Stage 4 critters (Key Critters) ===
// Forest bunny, space alien, farm piglet. Big eyes, round shapes, rosy cheeks.
import { useId } from 'react'
import type { SpriteProps } from '../../themes'

function Eyes({ y, gap, r = 6, color = '#1f2937' }: { y: number; gap: number; r?: number; color?: string }) {
  return (
    <g>
      <circle cx={50 - gap} cy={y} r={r} fill={color} />
      <circle cx={50 + gap} cy={y} r={r} fill={color} />
      <circle cx={50 - gap + r * 0.35} cy={y - r * 0.4} r={r * 0.38} fill="#fff" />
      <circle cx={50 + gap + r * 0.35} cy={y - r * 0.4} r={r * 0.38} fill="#fff" />
    </g>
  )
}

export function ForestBunny({ theme, size, animated }: SpriteProps) {
  const furId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={furId} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d6d3d1" />
        </radialGradient>
      </defs>
      {/* ears */}
      <g className={animated ? 'animate-wiggle' : undefined}>
        <ellipse cx="36" cy="22" rx="8" ry="20" fill="#e7e5e4" transform="rotate(-12 36 22)" />
        <ellipse cx="36" cy="23" rx="4" ry="14" fill="#fda4af" transform="rotate(-12 36 23)" />
        <ellipse cx="64" cy="22" rx="8" ry="20" fill="#e7e5e4" transform="rotate(12 64 22)" />
        <ellipse cx="64" cy="23" rx="4" ry="14" fill="#fda4af" transform="rotate(12 64 23)" />
      </g>
      {/* body and head */}
      <ellipse cx="50" cy="78" rx="24" ry="18" fill={`url(#${furId})`} />
      <circle cx="50" cy="54" r="24" fill={`url(#${furId})`} />
      <ellipse cx="50" cy="82" rx="12" ry="10" fill="#fff" />
      {/* leaf on head in the theme color */}
      <path d="M50 32 Q58 22 66 28 Q58 36 50 32 Z" fill={theme.accent} />
      <path d="M50 32 Q58 29 64 29" stroke="#3f6212" strokeWidth="1.2" fill="none" />
      <Eyes y={52} gap={10} r={6.5} />
      <circle cx="35" cy="62" r="4.5" fill="#fb7185" opacity="0.45" />
      <circle cx="65" cy="62" r="4.5" fill="#fb7185" opacity="0.45" />
      <path d="M46 60 Q50 64 54 60 Z" fill="#f472b6" />
      <path d="M44 66 Q47 69 50 66 Q53 69 56 66" stroke="#57534e" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* paws */}
      <ellipse cx="38" cy="92" rx="7" ry="4" fill="#e7e5e4" />
      <ellipse cx="62" cy="92" rx="7" ry="4" fill="#e7e5e4" />
    </svg>
  )
}

export function SpaceAlien({ theme, size, animated }: SpriteProps) {
  const skinId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={skinId} cx="40%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#bbf7d0" />
          <stop offset="100%" stopColor="#4ade80" />
        </radialGradient>
      </defs>
      {/* antennae */}
      <path d="M38 26 Q30 12 24 10" stroke="#22c55e" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M62 26 Q70 12 76 10" stroke="#22c55e" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="10" r="5" fill={theme.accent} className={animated ? 'animate-glow' : undefined} />
      <circle cx="76" cy="10" r="5" fill={theme.accent} className={animated ? 'animate-glow' : undefined} />
      {/* little arms */}
      <path d="M26 70 Q16 64 14 54" stroke="#4ade80" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M74 70 Q84 64 86 54" stroke="#4ade80" strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* body: round blob in a little suit */}
      <path d="M26 66 Q26 92 50 94 Q74 92 74 66 Z" fill={theme.accent} />
      <circle cx="50" cy="80" r="5" fill="#fef08a" />
      <ellipse cx="50" cy="50" rx="30" ry="27" fill={`url(#${skinId})`} />
      {/* one big eye plus two small: friendly, not scary */}
      <circle cx="50" cy="46" r="13" fill="#fff" />
      <circle cx="51" cy="47" r="8" fill="#1e1b4b" />
      <circle cx="54" cy="43" r="3" fill="#fff" />
      <circle cx="32" cy="42" r="4" fill="#fff" />
      <circle cx="32.5" cy="42.5" r="2.4" fill="#1e1b4b" />
      <circle cx="68" cy="42" r="4" fill="#fff" />
      <circle cx="68.5" cy="42.5" r="2.4" fill="#1e1b4b" />
      <path d="M40 64 Q50 72 60 64" stroke="#14532d" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="30" cy="58" r="4" fill="#f9a8d4" opacity="0.6" />
      <circle cx="70" cy="58" r="4" fill="#f9a8d4" opacity="0.6" />
    </svg>
  )
}

export function FarmPiglet({ theme, size, animated }: SpriteProps) {
  const skinId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={skinId} cx="42%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fce7f3" />
          <stop offset="100%" stopColor="#f9a8d4" />
        </radialGradient>
      </defs>
      {/* curly tail */}
      <path d="M78 74 q8 -2 6 -8 q-2 -5 -6 -1 q-3 4 3 6" stroke="#f472b6" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* body */}
      <ellipse cx="50" cy="74" rx="30" ry="20" fill={`url(#${skinId})`} />
      <rect x="30" y="84" width="9" height="12" rx="4" fill="#f9a8d4" />
      <rect x="61" y="84" width="9" height="12" rx="4" fill="#f9a8d4" />
      {/* ears */}
      <path d="M26 30 L22 10 L42 22 Z" fill="#f472b6" strokeLinejoin="round" />
      <path d="M74 30 L78 10 L58 22 Z" fill="#f472b6" strokeLinejoin="round" />
      {/* head */}
      <circle cx="50" cy="44" r="26" fill={`url(#${skinId})`} />
      {/* bandana in theme color */}
      <path d="M30 62 Q50 74 70 62 L66 70 Q50 80 34 70 Z" fill={theme.accent} />
      <Eyes y={38} gap={11} r={5.5} />
      <ellipse cx="50" cy="52" rx="11" ry="8" fill="#f472b6" />
      <ellipse cx="46" cy="52" rx="2.4" ry="3.2" fill="#9d174d" />
      <ellipse cx="54" cy="52" rx="2.4" ry="3.2" fill="#9d174d" />
      <circle cx="32" cy="48" r="4" fill="#fb7185" opacity="0.5" />
      <circle cx="68" cy="48" r="4" fill="#fb7185" opacity="0.5" />
    </svg>
  )
}
