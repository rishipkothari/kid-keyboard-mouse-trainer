// === SPRITES: Stage 3 bee and flower (Catch the Bee) ===
// Bees face right (flip with scaleX(-1) to face left). Flowers have their head center at
// FLOWER_HEAD (fractions of the sprite size) so bees can land on them.
import { useId } from 'react'
import { useTheme } from '../../ThemeContext'
import type { SpriteProps, ThemeName } from '../../themes'

// --- bee ---
interface BeeLook {
  body: string
  stripe: string
  head: string
  wing: string
  outline: string
  /** Space bees wear a bubble helmet */
  helmet?: boolean
  /** Antenna tip color */
  tip: string
}

const BEES: Record<ThemeName, BeeLook> = {
  forest: { body: '#facc15', stripe: '#292524', head: '#facc15', wing: '#e0f2fe', outline: '#292524', tip: '#292524' },
  space: {
    body: '#67e8f9',
    stripe: '#7c3aed',
    head: '#a5f3fc',
    wing: '#f5d0fe',
    outline: '#4c1d95',
    helmet: true,
    tip: '#f472b6',
  },
  farm: { body: '#fb923c', stripe: '#78350f', head: '#fdba74', wing: '#fefce8', outline: '#78350f', tip: '#ef4444' },
}

function BeeBase({ size, animated, look }: { size: number; animated?: boolean; look: BeeLook }) {
  const clipId = useId()
  const wingClass = animated ? 's3-wing' : undefined
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      <defs>
        <clipPath id={clipId}>
          <ellipse cx="42" cy="58" rx="30" ry="24" />
        </clipPath>
      </defs>
      {/* wings */}
      <ellipse className={wingClass} cx="34" cy="28" rx="14" ry="20" fill={look.wing} opacity="0.85" stroke={look.outline} strokeWidth="2.5" transform="rotate(-20 34 28)" />
      <ellipse className={wingClass} cx="52" cy="26" rx="12" ry="18" fill={look.wing} opacity="0.85" stroke={look.outline} strokeWidth="2.5" transform="rotate(18 52 26)" />
      {/* body */}
      <ellipse cx="42" cy="58" rx="30" ry="24" fill={look.body} />
      <g clipPath={`url(#${clipId})`} fill={look.stripe}>
        <rect x="22" y="30" width="9" height="56" />
        <rect x="40" y="30" width="9" height="56" />
      </g>
      <ellipse cx="42" cy="58" rx="30" ry="24" fill="none" stroke={look.outline} strokeWidth="3" />
      {/* antennae */}
      <path d="M78 38 Q80 22 72 16 M84 40 Q92 26 88 18" stroke={look.outline} strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="72" cy="16" r="4" fill={look.tip} />
      <circle cx="88" cy="18" r="4" fill={look.tip} />
      {/* head */}
      <circle cx="78" cy="54" r="18" fill={look.head} stroke={look.outline} strokeWidth="3" />
      <circle cx="83" cy="50" r="6.5" fill="#1f2937" />
      <circle cx="85" cy="47.5" r="2.4" fill="#fff" />
      <circle cx="86" cy="62" r="3.5" fill="#fb7185" opacity="0.6" />
      <path d="M74 62 Q80 68 86 64" stroke="#1f2937" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {look.helmet && (
        <g>
          <circle cx="78" cy="54" r="23" fill="#e0f2fe" opacity="0.25" stroke="#e0f2fe" strokeWidth="2" />
          <path d="M66 40 Q72 34 80 34" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
        </g>
      )}
    </svg>
  )
}

export function BeeArt({ theme, size, animated }: SpriteProps) {
  return <BeeBase size={size} animated={animated} look={BEES[theme.name]} />
}

/** The current theme's bee. */
export function BeeSprite({ size, animated = true }: { size: number; animated?: boolean }) {
  const theme = useTheme()
  return <BeeBase size={size} animated={animated} look={BEES[theme.name]} />
}

// --- flower ---
/** The flower head's center, as fractions of the sprite's width and height. */
export const FLOWER_HEAD = { x: 0.5, y: 0.34 } as const

interface FlowerLook {
  petals: string[]
  center: string
  stem: string
  leaf: string
  /** round petals, pointy crystal petals or long sunflower petals */
  shape: 'round' | 'crystal' | 'long'
  count: number
}

const FLOWERS: Record<ThemeName, FlowerLook> = {
  forest: { petals: ['#f472b6', '#c084fc', '#fda4af', '#fb7185'], center: '#facc15', stem: '#4d7c0f', leaf: '#65a30d', shape: 'round', count: 6 },
  space: { petals: ['#67e8f9', '#f0abfc', '#a5b4fc', '#86efac'], center: '#fef9c3', stem: '#2dd4bf', leaf: '#14b8a6', shape: 'crystal', count: 5 },
  farm: { petals: ['#facc15', '#fb923c', '#f9a8d4', '#fde047'], center: '#78350f', stem: '#16a34a', leaf: '#22c55e', shape: 'long', count: 10 },
}

function petalPath(shape: FlowerLook['shape']): string {
  // A petal pointing up from the head center at (50, 34).
  if (shape === 'crystal') return 'M50 34 L42 16 L50 4 L58 16 Z'
  if (shape === 'long') return 'M50 34 Q43 20 50 6 Q57 20 50 34 Z'
  return 'M50 34 Q36 22 42 12 Q50 4 58 12 Q64 22 50 34 Z'
}

function FlowerBase({ size, kind, look }: { size: number; kind: number; look: FlowerLook }) {
  const glowId = useId()
  const petal = look.petals[((kind % look.petals.length) + look.petals.length) % look.petals.length]
  const d = petalPath(look.shape)
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      {look.shape === 'crystal' && (
        <defs>
          <radialGradient id={glowId}>
            <stop offset="0%" stopColor={petal} stopOpacity="0.6" />
            <stop offset="100%" stopColor={petal} stopOpacity="0" />
          </radialGradient>
        </defs>
      )}
      <path d="M50 40 Q46 70 50 98" stroke={look.stem} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M49 74 Q30 60 22 70 Q34 82 49 76 Z" fill={look.leaf} />
      <path d="M50 84 Q68 70 78 78 Q66 90 50 86 Z" fill={look.leaf} />
      {look.shape === 'crystal' && <circle cx="50" cy="34" r="34" fill={`url(#${glowId})`} />}
      {Array.from({ length: look.count }, (_, i) => (
        <path
          key={i}
          d={d}
          fill={petal}
          stroke="#000"
          strokeOpacity="0.15"
          strokeWidth="1.5"
          transform={`rotate(${(360 / look.count) * i} 50 34)`}
        />
      ))}
      <circle cx="50" cy="34" r={look.shape === 'long' ? 11 : 8} fill={look.center} />
      {look.shape === 'long' && (
        <g fill="#451a03">
          <circle cx="46" cy="31" r="1.5" />
          <circle cx="53" cy="32" r="1.5" />
          <circle cx="49" cy="38" r="1.5" />
        </g>
      )}
    </svg>
  )
}

export function FlowerArt({ theme, size }: SpriteProps) {
  return <FlowerBase size={size} kind={0} look={FLOWERS[theme.name]} />
}

/** The current theme's flower, colored by `kind`. */
export function FlowerSprite({ size, kind }: { size: number; kind: number }) {
  const theme = useTheme()
  return <FlowerBase size={size} kind={kind} look={FLOWERS[theme.name]} />
}
