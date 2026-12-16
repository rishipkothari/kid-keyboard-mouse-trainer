// === SPRITES: Stage 7 drops (Letter Drops) ===
// Things that drift down with a letter on them: forest leaf and acorn, space meteor and little
// falling star, farm apple and egg. The letter is drawn over the middle of the body (around
// 50, 58), so each body leaves that spot plain. `variant` picks the second object of the pair.
import { useId, type ComponentType } from 'react'
import type { SpriteProps, ThemeName } from '../../themes'

export interface DropArtProps extends SpriteProps {
  variant?: 0 | 1
}

export function ForestLeaf({ size, animated }: SpriteProps) {
  const leafId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <linearGradient id={leafId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      {/* stem */}
      <path d="M50 92 Q52 98 58 99" stroke="#7c2d12" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* leaf with soft lobes */}
      <path
        d="M50 4 Q60 14 70 12 Q70 24 82 28 Q76 38 90 46 Q80 54 86 66 Q72 68 66 80 Q58 80 50 94 Q42 80 34 80 Q28 68 14 66 Q20 54 10 46 Q24 38 18 28 Q30 24 30 12 Q40 14 50 4 Z"
        fill={`url(#${leafId})`}
        stroke="#9a3412"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* veins, kept to the edges so the letter stays clear */}
      <path d="M50 92 L50 84 M50 14 L50 22 M24 36 L32 42 M76 36 L68 42 M20 60 L30 58 M80 60 L70 58" stroke="#9a3412" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
      <ellipse cx="34" cy="26" rx="6" ry="3.5" fill="#fff" opacity="0.35" transform="rotate(-35 34 26)" />
    </svg>
  )
}

function ForestAcorn({ size, animated }: SpriteProps) {
  const nutId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={nutId} cx="40%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="100%" stopColor="#d97706" />
        </radialGradient>
      </defs>
      {/* nut */}
      <path d="M18 36 Q16 78 50 96 Q84 78 82 36 Z" fill={`url(#${nutId})`} stroke="#92400e" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M46 92 Q50 98 54 92" fill="#92400e" />
      {/* cap */}
      <path d="M12 38 Q14 14 50 12 Q86 14 88 38 Q50 46 12 38 Z" fill="#92400e" stroke="#78350f" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M24 22 L34 38 M38 16 L46 40 M54 14 L58 40 M68 17 L70 39 M80 25 L80 37" stroke="#b45309" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M50 12 Q50 4 58 2" stroke="#78350f" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <ellipse cx="28" cy="52" rx="4" ry="8" fill="#fff" opacity="0.35" />
    </svg>
  )
}

export function SpaceMeteor({ theme, size, animated }: SpriteProps) {
  const tailId = useId()
  const rockId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <linearGradient id={tailId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#fb923c" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#facc15" stopOpacity="0.6" />
          <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={rockId} cx="38%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </radialGradient>
      </defs>
      {/* the glowing tail streams up behind it as it falls */}
      <path d="M22 56 Q26 20 36 0 L64 0 Q74 20 78 56 Z" fill={`url(#${tailId})`} />
      <path d="M34 50 Q40 22 46 6 M66 50 Q60 22 54 6" stroke="#fde68a" strokeWidth="3" opacity="0.7" fill="none" strokeLinecap="round" />
      {/* lumpy rock */}
      <path
        d="M50 24 Q64 22 74 32 Q86 40 84 58 Q86 76 70 86 Q56 96 42 90 Q22 88 16 72 Q10 56 20 42 Q30 26 50 24 Z"
        fill={`url(#${rockId})`}
        stroke="#334155"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="70" r="5" fill="#475569" opacity="0.6" />
      <circle cx="74" cy="44" r="4.5" fill="#475569" opacity="0.6" />
      <circle cx="68" cy="78" r="3.5" fill="#475569" opacity="0.6" />
      <ellipse cx="34" cy="38" rx="7" ry="4" fill="#fff" opacity="0.45" transform="rotate(-30 34 38)" />
    </svg>
  )
}

function SpaceFallingStar({ theme, size, animated }: SpriteProps) {
  const tailId = useId()
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 42 : 22
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(60 + r * Math.sin(a)).toFixed(1)}`)
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <linearGradient id={tailId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={theme.accent} stopOpacity="0.9" />
          <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M30 50 Q36 18 42 0 L58 0 Q64 18 70 50 Z" fill={`url(#${tailId})`} />
      <path d={`M${pts.join(' L')} Z`} fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="38" cy="46" rx="5" ry="3" fill="#fff" opacity="0.6" transform="rotate(-30 38 46)" />
    </svg>
  )
}

export function FarmApple({ size, animated }: SpriteProps) {
  const skinId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={skinId} cx="36%" cy="36%" r="72%">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="55%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#b91c1c" />
        </radialGradient>
      </defs>
      <path
        d="M50 28 Q36 16 22 24 Q6 36 10 60 Q14 86 34 94 Q44 98 50 94 Q56 98 66 94 Q86 86 90 60 Q94 36 78 24 Q64 16 50 28 Z"
        fill={`url(#${skinId})`}
        stroke="#991b1b"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M50 28 Q48 14 54 6" stroke="#78350f" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <path d="M54 14 Q66 2 80 8 Q70 22 54 14 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="26" cy="42" rx="5" ry="9" fill="#fff" opacity="0.45" transform="rotate(20 26 42)" />
    </svg>
  )
}

function FarmEgg({ size, animated }: SpriteProps) {
  const shellId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animated ? 'animate-bob' : undefined}>
      <defs>
        <radialGradient id={shellId} cx="38%" cy="34%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fcd34d" />
        </radialGradient>
      </defs>
      <path d="M50 4 Q82 6 86 56 Q88 96 50 97 Q12 96 14 56 Q18 6 50 4 Z" fill={`url(#${shellId})`} stroke="#b45309" strokeWidth="2.5" />
      <circle cx="30" cy="30" r="2.5" fill="#d97706" opacity="0.5" />
      <circle cx="72" cy="34" r="2" fill="#d97706" opacity="0.5" />
      <circle cx="76" cy="76" r="2.5" fill="#d97706" opacity="0.5" />
      <circle cx="24" cy="80" r="2" fill="#d97706" opacity="0.5" />
      <ellipse cx="32" cy="22" rx="5" ry="9" fill="#fff" opacity="0.8" transform="rotate(25 32 22)" />
    </svg>
  )
}

export function ForestDrop({ variant = 0, ...props }: DropArtProps) {
  return variant === 1 ? <ForestAcorn {...props} /> : <ForestLeaf {...props} />
}

export function SpaceDrop({ variant = 0, ...props }: DropArtProps) {
  return variant === 1 ? <SpaceFallingStar {...props} /> : <SpaceMeteor {...props} />
}

export function FarmDrop({ variant = 0, ...props }: DropArtProps) {
  return variant === 1 ? <FarmEgg {...props} /> : <FarmApple {...props} />
}

/** The drop art for each theme, and whether it sways like a leaf or falls nearly straight. */
export const DROP_ART: Record<ThemeName, { Art: ComponentType<DropArtProps>; sway: boolean }> = {
  forest: { Art: ForestDrop, sway: true },
  space: { Art: SpaceDrop, sway: false },
  farm: { Art: FarmDrop, sway: false },
}
