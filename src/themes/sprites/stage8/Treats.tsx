// === SPRITES: Stage 8 treats, obstacles and counters (Arrow Path, Arrow Pick) ===
// Treats the critter hops to: forest carrot, space star cookie, farm apple.
// Friendly obstacles: forest rock, space crater, farm hay bale.
// Arrow Pick's counter: a picture card with a gold check, one per theme.
import type { ComponentType, ReactNode } from 'react'
import type { SpriteProps, ThemeName } from '../../themes'

function Svg({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible" aria-hidden="true">
      {children}
    </svg>
  )
}

// --- treats ---
function Carrot({ size }: { size: number }) {
  return (
    <Svg size={size}>
      <path d="M50 30 Q40 10 30 8 Q38 22 46 32 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M50 30 Q52 6 60 2 Q60 20 54 32 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M52 32 Q70 14 80 16 Q70 30 56 36 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M30 36 Q50 22 70 36 Q62 66 50 96 Q38 66 30 36 Z" fill="#fb923c" stroke="#c2410c" strokeWidth="3" strokeLinejoin="round" />
      <path d="M38 48 L46 50 M54 60 L62 58 M42 72 L49 74" stroke="#c2410c" strokeWidth="3" strokeLinecap="round" />
      <path d="M40 40 Q44 36 48 36" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.5" fill="none" />
    </Svg>
  )
}

function StarCookie({ size }: { size: number }) {
  return (
    <Svg size={size}>
      <path
        d="M50 6 L61 36 L94 37 L68 57 L78 90 L50 71 L22 90 L32 57 L6 37 L39 36 Z"
        fill="#fbbf24"
        stroke="#b45309"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M50 18 L58 40 L80 41 L62 55 L69 78 L50 64 L31 78 L38 55 L20 41 L42 40 Z" fill="#fde68a" />
      <circle cx="44" cy="46" r="3.5" fill="#f472b6" />
      <circle cx="58" cy="50" r="3.5" fill="#38bdf8" />
      <circle cx="50" cy="60" r="3.5" fill="#4ade80" />
      <circle cx="53" cy="38" r="3" fill="#c084fc" />
    </Svg>
  )
}

function Apple({ size }: { size: number }) {
  return (
    <Svg size={size}>
      <path d="M50 28 Q50 14 56 8" stroke="#78350f" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M54 18 Q70 6 80 16 Q66 28 54 18 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
      <path
        d="M50 28 Q28 16 14 34 Q4 56 20 80 Q34 98 50 88 Q66 98 80 80 Q96 56 86 34 Q72 16 50 28 Z"
        fill="#ef4444"
        stroke="#b91c1c"
        strokeWidth="3"
      />
      <ellipse cx="30" cy="44" rx="6" ry="10" fill="#fff" opacity="0.45" transform="rotate(20 30 44)" />
    </Svg>
  )
}

const TREATS: Record<ThemeName, ComponentType<{ size: number }>> = { forest: Carrot, space: StarCookie, farm: Apple }

/** The treat the critter hops to, in the theme's style. */
export function TreatArt({ theme, size }: SpriteProps) {
  const Art = TREATS[theme.name]
  return <Art size={size} />
}

// --- obstacles ---
function Rock({ size }: { size: number }) {
  return (
    <Svg size={size}>
      <ellipse cx="50" cy="86" rx="40" ry="8" fill="#000" opacity="0.15" />
      <path d="M12 84 Q8 56 26 40 Q40 22 60 28 Q84 34 90 62 Q92 84 80 86 Z" fill="#a8a29e" stroke="#57534e" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M30 46 Q40 34 54 36" stroke="#e7e5e4" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M58 60 Q66 56 72 64" stroke="#78716c" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M14 82 Q20 70 30 74 Q32 64 42 70" fill="#65a30d" opacity="0.9" />
      {/* a sleepy smile: friendly, not scary */}
      <path d="M38 60 Q42 63 46 60 M56 60 Q60 63 64 60" stroke="#44403c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M47 70 Q51 73 55 70" stroke="#44403c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </Svg>
  )
}

function Crater({ size }: { size: number }) {
  return (
    <Svg size={size}>
      <ellipse cx="50" cy="62" rx="44" ry="26" fill="#94a3b8" stroke="#475569" strokeWidth="3.5" />
      <ellipse cx="50" cy="60" rx="32" ry="17" fill="#475569" />
      <ellipse cx="50" cy="64" rx="26" ry="12" fill="#334155" />
      <path d="M22 54 Q34 44 50 44" stroke="#e2e8f0" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
      <circle cx="16" cy="76" r="4" fill="#64748b" />
      <circle cx="86" cy="74" r="3" fill="#64748b" />
      <circle cx="78" cy="40" r="2" fill="#fef9c3" />
    </Svg>
  )
}

function HayBale({ size }: { size: number }) {
  return (
    <Svg size={size}>
      <ellipse cx="50" cy="88" rx="42" ry="7" fill="#000" opacity="0.12" />
      <rect x="10" y="30" width="80" height="56" rx="12" fill="#facc15" stroke="#a16207" strokeWidth="3.5" />
      <path d="M18 44 H40 M54 42 H80 M20 58 H36 M48 60 H82 M16 74 H44 M58 74 H80" stroke="#ca8a04" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 30 V86 M68 30 V86" stroke="#b91c1c" strokeWidth="5" />
      <path d="M12 34 l-4 -6 M24 30 l-2 -7 M80 30 l3 -7 M88 36 l5 -5" stroke="#ca8a04" strokeWidth="3" strokeLinecap="round" />
    </Svg>
  )
}

const OBSTACLES: Record<ThemeName, ComponentType<{ size: number }>> = { forest: Rock, space: Crater, farm: HayBale }

/** A friendly thing in the way: rock, crater or hay bale. */
export function ObstacleArt({ theme, size }: SpriteProps) {
  const Art = OBSTACLES[theme.name]
  return <Art size={size} />
}

// --- Arrow Pick counter: a chosen picture card ---
const CARD_PIC: Record<ThemeName, ReactNode> = {
  forest: (
    <g>
      <path d="M50 26 L68 56 H58 L72 76 H28 L42 56 H32 Z" fill="#16a34a" stroke="#14532d" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="46" y="76" width="8" height="10" fill="#92400e" />
    </g>
  ),
  space: (
    <g>
      <circle cx="50" cy="56" r="18" fill="#a78bfa" stroke="#5b21b6" strokeWidth="2.5" />
      <ellipse cx="50" cy="58" rx="30" ry="7" fill="none" stroke="#fbbf24" strokeWidth="4" transform="rotate(-15 50 58)" />
    </g>
  ),
  farm: (
    <g>
      <ellipse cx="50" cy="58" rx="16" ry="21" fill="#fffbeb" stroke="#a16207" strokeWidth="2.5" />
      <ellipse cx="44" cy="50" rx="4" ry="7" fill="#fff" />
    </g>
  ),
}

export function PickCardArt({ theme, size }: SpriteProps) {
  return (
    <Svg size={size}>
      <rect x="10" y="12" width="80" height="80" rx="16" fill="#fff" stroke={theme.accent} strokeWidth="8" />
      {CARD_PIC[theme.name]}
      <circle cx="80" cy="20" r="15" fill="#22c55e" stroke="#fff" strokeWidth="4" />
      <path d="M72 20 L78 26 L88 14" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}
