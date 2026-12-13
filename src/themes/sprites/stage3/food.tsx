// === SPRITES: Stage 3 food and trash can (Feed the Monster) ===
// Three snacks per theme: forest berries, mushroom, acorn; space star cookie, planet donut,
// rocket ice pop; farm carrot, apple, corn. Plus a friendly trash can per theme.
import type { ComponentType, ReactNode } from 'react'
import { useTheme } from '../../ThemeContext'
import type { SpriteProps, ThemeName } from '../../themes'

interface ArtProps {
  size: number
}

function Svg({ size, children }: ArtProps & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      {children}
    </svg>
  )
}

// --- forest ---
function Berries({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <path d="M50 30 Q52 18 60 12" stroke="#3f6212" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M56 18 Q74 6 82 20 Q68 28 56 18 Z" fill="#65a30d" />
      <circle cx="36" cy="58" r="18" fill="#4f46e5" stroke="#312e81" strokeWidth="2.5" />
      <circle cx="64" cy="58" r="18" fill="#6366f1" stroke="#312e81" strokeWidth="2.5" />
      <circle cx="50" cy="38" r="17" fill="#4338ca" stroke="#312e81" strokeWidth="2.5" />
      <circle cx="50" cy="78" r="16" fill="#4f46e5" stroke="#312e81" strokeWidth="2.5" />
      <circle cx="30" cy="52" r="4" fill="#fff" opacity="0.6" />
      <circle cx="58" cy="52" r="4" fill="#fff" opacity="0.6" />
      <circle cx="44" cy="32" r="4" fill="#fff" opacity="0.6" />
      <circle cx="44" cy="72" r="4" fill="#fff" opacity="0.6" />
    </Svg>
  )
}

function Mushroom({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <path d="M38 52 Q36 84 42 90 Q50 94 58 90 Q64 84 62 52 Z" fill="#fef3c7" stroke="#d6a35c" strokeWidth="3" />
      <path d="M10 56 Q12 14 50 12 Q88 14 90 56 Q50 66 10 56 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="3" />
      <circle cx="32" cy="36" r="7" fill="#fff" />
      <circle cx="56" cy="26" r="6" fill="#fff" />
      <circle cx="72" cy="44" r="6" fill="#fff" />
      <circle cx="46" cy="48" r="4" fill="#fff" />
    </Svg>
  )
}

function Acorn({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <path d="M24 44 Q22 86 50 94 Q78 86 76 44 Z" fill="#d97706" stroke="#92400e" strokeWidth="3" />
      <path d="M36 54 Q34 74 44 84" stroke="#fbbf24" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M16 46 Q18 22 50 20 Q82 22 84 46 Q50 54 16 46 Z" fill="#78350f" stroke="#451a03" strokeWidth="3" />
      <path d="M28 34 l8 6 M44 28 l6 8 M62 28 l-4 8 M74 36 l-8 4" stroke="#a16207" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M50 20 Q50 10 58 6" stroke="#451a03" strokeWidth="4" fill="none" strokeLinecap="round" />
    </Svg>
  )
}

// --- space ---
function StarCookie({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <path
        d="M50 6 L61 36 L94 37 L68 57 L78 90 L50 71 L22 90 L32 57 L6 37 L39 36 Z"
        fill="#facc15"
        stroke="#ca8a04"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="42" cy="46" r="3" fill="#f472b6" />
      <circle cx="58" cy="52" r="3" fill="#38bdf8" />
      <circle cx="50" cy="62" r="3" fill="#4ade80" />
      <circle cx="54" cy="38" r="2.5" fill="#c084fc" />
    </Svg>
  )
}

function PlanetDonut({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <ellipse cx="50" cy="54" rx="46" ry="13" fill="none" stroke="#67e8f9" strokeWidth="5" transform="rotate(-18 50 54)" />
      <circle cx="50" cy="50" r="32" fill="#f472b6" stroke="#be185d" strokeWidth="3" />
      <circle cx="50" cy="50" r="10" fill="#1d1d4d" stroke="#be185d" strokeWidth="3" />
      <path d="M32 34 l4 3 M64 30 l-2 5 M70 54 l-5 2 M36 64 l5 -1 M54 70 l2 -5" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      {/* front half of the ring */}
      <path d="M8 66 Q50 74 92 40" stroke="#67e8f9" strokeWidth="5" fill="none" strokeLinecap="round" transform="rotate(-4 50 54)" />
    </Svg>
  )
}

function RocketPop({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <rect x="46" y="74" width="8" height="22" rx="4" fill="#fcd34d" stroke="#b45309" strokeWidth="2" />
      <path d="M50 4 Q72 22 70 76 L30 76 Q28 22 50 4 Z" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="3" />
      <path d="M50 4 Q62 14 66 30 L34 30 Q38 14 50 4 Z" fill="#f87171" />
      <path d="M31 52 L30 76 L70 76 L69 52 Z" fill="#a78bfa" />
      <circle cx="50" cy="42" r="8" fill="#e0f2fe" stroke="#1d4ed8" strokeWidth="2.5" />
      <path d="M30 60 L18 76 L30 72 Z M70 60 L82 76 L70 72 Z" fill="#f87171" />
    </Svg>
  )
}

// --- farm ---
function Carrot({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <path d="M50 26 Q40 6 30 8 M50 26 Q50 4 56 2 M50 26 Q62 8 72 10" stroke="#16a34a" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M30 28 Q50 20 70 28 Q66 60 52 94 Q48 96 46 92 Q34 60 30 28 Z" fill="#f97316" stroke="#c2410c" strokeWidth="3" />
      <path d="M38 42 l8 2 M56 52 l8 -2 M42 64 l7 2 M54 76 l5 -1" stroke="#c2410c" strokeWidth="2.5" strokeLinecap="round" />
    </Svg>
  )
}

function Apple({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <path d="M50 28 Q50 14 56 8" stroke="#78350f" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M54 18 Q70 6 80 16 Q66 28 54 18 Z" fill="#22c55e" />
      <path d="M50 28 Q28 16 14 34 Q4 56 20 80 Q34 98 50 88 Q66 98 80 80 Q96 56 86 34 Q72 16 50 28 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="3" />
      <ellipse cx="30" cy="44" rx="6" ry="10" fill="#fff" opacity="0.45" transform="rotate(20 30 44)" />
    </Svg>
  )
}

function Corn({ size }: ArtProps) {
  return (
    <Svg size={size}>
      <ellipse cx="50" cy="46" rx="18" ry="38" fill="#fde047" stroke="#ca8a04" strokeWidth="3" />
      <g fill="#facc15" stroke="#eab308" strokeWidth="1">
        {[20, 32, 44, 56, 68].map((y) => (
          <g key={y}>
            <circle cx="42" cy={y} r="4.5" />
            <circle cx="50" cy={y + 2} r="4.5" />
            <circle cx="58" cy={y} r="4.5" />
          </g>
        ))}
      </g>
      <path d="M50 94 Q24 80 28 40 Q40 70 50 80 Z" fill="#4ade80" stroke="#15803d" strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 94 Q76 80 72 40 Q60 70 50 80 Z" fill="#22c55e" stroke="#15803d" strokeWidth="3" strokeLinejoin="round" />
    </Svg>
  )
}

const FOODS: Record<ThemeName, ComponentType<ArtProps>[]> = {
  forest: [Berries, Mushroom, Acorn],
  space: [StarCookie, PlanetDonut, RocketPop],
  farm: [Carrot, Apple, Corn],
}

export const FOOD_KINDS = 3

/** The current theme's food number `kind` (0 to FOOD_KINDS - 1). */
export function FoodSprite({ size, kind }: { size: number; kind: number }) {
  const theme = useTheme()
  const list = FOODS[theme.name]
  const Art = list[((kind % list.length) + list.length) % list.length]
  return <Art size={size} />
}

export const ForestFood = ({ size }: SpriteProps) => <Berries size={size} />
export const SpaceFood = ({ size }: SpriteProps) => <StarCookie size={size} />
export const FarmFood = ({ size }: SpriteProps) => <Carrot size={size} />

// --- trash can ---
interface TrashLook {
  body: string
  dark: string
  lid: string
}

const TRASH: Record<ThemeName, TrashLook> = {
  forest: { body: '#a16207', dark: '#713f12', lid: '#ca8a04' },
  space: { body: '#94a3b8', dark: '#475569', lid: '#cbd5e1' },
  farm: { body: '#9ca3af', dark: '#4b5563', lid: '#d1d5db' },
}

export function TrashArt({ theme, size }: SpriteProps) {
  const t = TRASH[theme.name]
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      <path d="M20 30 L80 30 L73 94 Q50 98 27 94 Z" fill={t.body} stroke={t.dark} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M36 40 L38 86 M50 40 L50 88 M64 40 L62 86" stroke={t.dark} strokeWidth="4" strokeLinecap="round" opacity="0.55" />
      {/* lid, tipped open a little */}
      <g transform="rotate(-12 18 26)">
        <rect x="14" y="18" width="72" height="10" rx="5" fill={t.lid} stroke={t.dark} strokeWidth="3.5" />
        <path d="M42 18 Q50 6 58 18" stroke={t.dark} strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      {theme.name === 'space' && (
        <g fill={t.dark}>
          <circle cx="26" cy="36" r="2" />
          <circle cx="74" cy="36" r="2" />
          <circle cx="30" cy="88" r="2" />
          <circle cx="70" cy="88" r="2" />
        </g>
      )}
      {theme.name === 'forest' && <path d="M22 60 L78 60" stroke={t.dark} strokeWidth="3" opacity="0.6" />}
    </svg>
  )
}

/** The current theme's trash can. */
export function TrashSprite({ size }: { size: number }) {
  const theme = useTheme()
  return <TrashArt theme={theme} size={size} />
}
