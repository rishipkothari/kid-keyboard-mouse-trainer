// === SPRITES: Stage 8 pictures for Arrow Pick ===
// Twelve bold, simple pictures per theme, each with its word. Theme sprites are reused where they fit
// (owl, bunny, flower, rocket, alien, comet, piglet, chick...); the rest are drawn here on a 100 x 100 canvas.
import type { ComponentType, ReactNode } from 'react'
import type { SpokenWord } from '../../../voice/prompts'
import type { SpriteProps, ThemeName } from '../../themes'
import { Chick, Rocket } from '../Mascots'
import { ForestOwl } from '../stage2/Animals'
import { SpaceComet } from '../stage2/Fliers'
import { FoodSprite } from '../stage3/food'
import { FlowerArt } from '../stage3/garden'
import { FarmPiglet, ForestBunny, SpaceAlien } from '../stage4/Critters'
import { FarmSunStar, SpaceShinyStar } from '../stage4/Stars'
import { ObstacleArt, TreatArt } from './Treats'

export interface Picture {
  id: string
  word: SpokenWord
  Art: ComponentType<SpriteProps>
}

function Svg({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible" aria-hidden="true">
      {children}
    </svg>
  )
}

function Eyes({ x1, x2, y, r = 4 }: { x1: number; x2: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x1} cy={y} r={r} fill="#1f2937" />
      <circle cx={x2} cy={y} r={r} fill="#1f2937" />
      <circle cx={x1 + r * 0.35} cy={y - r * 0.4} r={r * 0.38} fill="#fff" />
      <circle cx={x2 + r * 0.35} cy={y - r * 0.4} r={r * 0.38} fill="#fff" />
    </g>
  )
}

// --- forest ---
function Tree({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <rect x="42" y="66" width="16" height="28" rx="3" fill="#92400e" stroke="#451a03" strokeWidth="3" />
      <circle cx="50" cy="40" r="28" fill="#22c55e" stroke="#14532d" strokeWidth="3.5" />
      <circle cx="28" cy="58" r="16" fill="#16a34a" stroke="#14532d" strokeWidth="3.5" />
      <circle cx="72" cy="58" r="16" fill="#16a34a" stroke="#14532d" strokeWidth="3.5" />
      <circle cx="40" cy="30" r="7" fill="#86efac" opacity="0.7" />
      <circle cx="62" cy="46" r="4" fill="#ef4444" />
      <circle cx="36" cy="52" r="4" fill="#ef4444" />
    </Svg>
  )
}

function Leaf({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <path d="M20 84 Q14 30 70 14 Q92 10 88 22 Q82 70 30 82 Z" fill="#f97316" stroke="#9a3412" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M12 92 Q40 60 78 24" stroke="#9a3412" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M36 62 L30 44 M50 50 L46 30 M62 38 L62 22 M44 58 L62 60 M56 46 L74 46" stroke="#9a3412" strokeWidth="2.5" strokeLinecap="round" />
    </Svg>
  )
}

function Log({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <rect x="10" y="36" width="70" height="40" rx="8" fill="#a16207" stroke="#451a03" strokeWidth="3.5" />
      <path d="M20 46 H50 M30 58 H66 M18 68 H40" stroke="#713f12" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="80" cy="56" rx="12" ry="20" fill="#fde68a" stroke="#451a03" strokeWidth="3.5" />
      <ellipse cx="80" cy="56" rx="6" ry="11" fill="none" stroke="#b45309" strokeWidth="2.5" />
      <circle cx="80" cy="56" r="2" fill="#b45309" />
      <path d="M40 36 Q38 24 46 20 Q50 30 44 36" fill="#4ade80" stroke="#15803d" strokeWidth="2" />
    </Svg>
  )
}

function Pinecone({ size }: SpriteProps) {
  const rows = [26, 38, 50, 62, 74]
  return (
    <Svg size={size}>
      <path d="M50 14 Q48 6 54 4" stroke="#451a03" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M50 14 Q80 24 76 54 Q72 84 50 94 Q28 84 24 54 Q20 24 50 14 Z" fill="#92400e" stroke="#451a03" strokeWidth="3.5" />
      {rows.map((y, i) => {
        const w = [12, 20, 22, 20, 12][i]
        return (
          <path
            key={y}
            d={`M${50 - w} ${y} Q${50 - w / 2} ${y + 8} 50 ${y + 2} Q${50 + w / 2} ${y + 8} ${50 + w} ${y}`}
            stroke="#fbbf24"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        )
      })}
    </Svg>
  )
}

function Bird({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <path d="M18 56 L4 46 L8 64 Z" fill="#1d4ed8" />
      <ellipse cx="46" cy="58" rx="32" ry="26" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="3.5" />
      <ellipse cx="52" cy="68" rx="18" ry="12" fill="#bfdbfe" />
      <path d="M28 50 Q40 40 52 52 Q40 62 28 50 Z" fill="#1d4ed8" />
      <circle cx="66" cy="42" r="18" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="3.5" />
      <path d="M82 40 L96 46 L82 50 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="70" cy="38" r="4" fill="#1f2937" />
      <circle cx="71.5" cy="36.5" r="1.5" fill="#fff" />
      <path d="M40 84 V92 M52 84 V92" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
    </Svg>
  )
}

function Moon({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <path d="M62 8 A42 42 0 1 0 92 66 A34 34 0 1 1 62 8 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="38" cy="64" r="4" fill="#facc15" />
      <circle cx="28" cy="44" r="3" fill="#facc15" />
      <circle cx="42" cy="54" r="3.5" fill="#1f2937" />
      <path d="M46 70 Q52 74 58 70" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="84" cy="22" r="3" fill="#fef9c3" />
    </Svg>
  )
}

function Frog({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <ellipse cx="50" cy="64" rx="38" ry="28" fill="#4ade80" stroke="#15803d" strokeWidth="3.5" />
      <circle cx="30" cy="34" r="14" fill="#4ade80" stroke="#15803d" strokeWidth="3.5" />
      <circle cx="70" cy="34" r="14" fill="#4ade80" stroke="#15803d" strokeWidth="3.5" />
      <circle cx="30" cy="34" r="8" fill="#fff" />
      <circle cx="70" cy="34" r="8" fill="#fff" />
      <Eyes x1={31} x2={71} y={35} r={4.5} />
      <path d="M30 62 Q50 78 70 62" stroke="#14532d" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="22" cy="62" r="5" fill="#fb7185" opacity="0.5" />
      <circle cx="78" cy="62" r="5" fill="#fb7185" opacity="0.5" />
      <ellipse cx="50" cy="80" rx="20" ry="8" fill="#bbf7d0" />
    </Svg>
  )
}

function Owl(props: SpriteProps) {
  return (
    <span className="contents" data-awake="true">
      <ForestOwl {...props} />
    </span>
  )
}

// --- space ---
function Planet({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <circle cx="50" cy="50" r="28" fill="#a78bfa" stroke="#5b21b6" strokeWidth="3.5" />
      <path d="M26 40 Q50 48 74 40 M24 56 Q50 64 76 56" stroke="#7c3aed" strokeWidth="4" fill="none" />
      <ellipse cx="50" cy="52" rx="46" ry="12" fill="none" stroke="#fbbf24" strokeWidth="6" transform="rotate(-16 50 52)" />
      <path d="M22 48 A28 28 0 0 1 78 48" fill="none" />
      <circle cx="40" cy="36" r="5" fill="#ddd6fe" opacity="0.8" />
    </Svg>
  )
}

function Ufo({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <path d="M38 70 L26 94 M62 70 L74 94" stroke="#fde047" strokeWidth="3" opacity="0.7" />
      <path d="M32 46 Q32 22 50 22 Q68 22 68 46 Z" fill="#7dd3fc" stroke="#0369a1" strokeWidth="3" opacity="0.95" />
      <circle cx="50" cy="38" r="7" fill="#4ade80" />
      <Eyes x1={47} x2={53} y={37} r={1.8} />
      <ellipse cx="50" cy="54" rx="44" ry="14" fill="#cbd5e1" stroke="#475569" strokeWidth="3.5" />
      <ellipse cx="50" cy="50" rx="30" ry="6" fill="#e2e8f0" />
      <circle cx="22" cy="56" r="4" fill="#f472b6" />
      <circle cx="40" cy="61" r="4" fill="#fde047" />
      <circle cx="60" cy="61" r="4" fill="#4ade80" />
      <circle cx="78" cy="56" r="4" fill="#38bdf8" />
    </Svg>
  )
}

function Satellite({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <g transform="rotate(-20 50 50)">
        <rect x="4" y="38" width="28" height="24" rx="2" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="3" />
        <path d="M13 38 V62 M22 38 V62 M4 50 H32" stroke="#93c5fd" strokeWidth="2" />
        <rect x="68" y="38" width="28" height="24" rx="2" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="3" />
        <path d="M77 38 V62 M86 38 V62 M68 50 H96" stroke="#93c5fd" strokeWidth="2" />
        <path d="M32 50 H68" stroke="#64748b" strokeWidth="4" />
        <rect x="38" y="34" width="24" height="32" rx="5" fill="#fbbf24" stroke="#92400e" strokeWidth="3" />
        <path d="M50 34 V22" stroke="#64748b" strokeWidth="3" />
        <path d="M40 18 Q50 26 60 18" stroke="#e2e8f0" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="50" cy="50" r="5" fill="#92400e" />
      </g>
    </Svg>
  )
}

function Helmet({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <rect x="22" y="78" width="56" height="14" rx="6" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
      <circle cx="50" cy="48" r="38" fill="#f8fafc" stroke="#475569" strokeWidth="3.5" />
      <rect x="22" y="30" width="56" height="38" rx="18" fill="#1e293b" stroke="#475569" strokeWidth="3" />
      <path d="M30 42 Q36 34 46 34" stroke="#7dd3fc" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="64" cy="56" r="3" fill="#c4b5fd" />
      <circle cx="14" cy="50" r="5" fill="#ef4444" />
      <circle cx="86" cy="50" r="5" fill="#ef4444" />
    </Svg>
  )
}

function Sun({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M50 2 L56 16 L44 16 Z" fill="#fb923c" transform={`rotate(${i * 30} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="30" fill="#facc15" stroke="#ea580c" strokeWidth="3.5" />
      <Eyes x1={40} x2={60} y={46} r={4} />
      <path d="M40 58 Q50 66 60 58" stroke="#7c2d12" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="56" r="4" fill="#fb7185" opacity="0.5" />
      <circle cx="68" cy="56" r="4" fill="#fb7185" opacity="0.5" />
    </Svg>
  )
}

function Telescope({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <path d="M50 58 L30 94 M50 58 L50 94 M50 58 L70 94" stroke="#64748b" strokeWidth="4.5" strokeLinecap="round" />
      <g transform="rotate(-30 50 50)">
        <rect x="14" y="40" width="64" height="20" rx="6" fill="#ec4899" stroke="#831843" strokeWidth="3" />
        <rect x="74" y="36" width="14" height="28" rx="4" fill="#f9a8d4" stroke="#831843" strokeWidth="3" />
        <rect x="6" y="44" width="10" height="12" rx="3" fill="#fbcfe8" stroke="#831843" strokeWidth="3" />
        <path d="M30 40 V60 M54 40 V60" stroke="#fbcfe8" strokeWidth="3" />
      </g>
      <path d="M84 10 L86 15 L91 17 L86 19 L84 24 L82 19 L77 17 L82 15 Z" fill="#fde047" />
    </Svg>
  )
}

// --- farm ---
function Cow({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <path d="M18 30 Q6 24 8 36 Q14 40 22 38 Z" fill="#f5f5f4" stroke="#44403c" strokeWidth="2.5" />
      <path d="M82 30 Q94 24 92 36 Q86 40 78 38 Z" fill="#f5f5f4" stroke="#44403c" strokeWidth="2.5" />
      <path d="M30 22 Q28 10 22 8 M70 22 Q72 10 78 8" stroke="#d6d3d1" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="50" cy="44" rx="32" ry="30" fill="#fafaf9" stroke="#44403c" strokeWidth="3.5" />
      <path d="M26 30 Q34 20 44 28 Q40 42 28 40 Z" fill="#44403c" />
      <path d="M66 52 Q78 44 80 56 Q74 64 66 60 Z" fill="#44403c" />
      <Eyes x1={38} x2={62} y={42} r={4.5} />
      <ellipse cx="50" cy="72" rx="26" ry="18" fill="#fda4af" stroke="#be123c" strokeWidth="3" />
      <ellipse cx="41" cy="72" rx="4" ry="5" fill="#9f1239" />
      <ellipse cx="59" cy="72" rx="4" ry="5" fill="#9f1239" />
    </Svg>
  )
}

function Barn({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <path d="M12 44 L50 12 L88 44 V92 H12 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M6 48 L50 10 L94 48" stroke="#f8fafc" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="32" y="56" width="36" height="36" fill="#fef2f2" stroke="#7f1d1d" strokeWidth="3" />
      <path d="M32 56 L68 92 M68 56 L32 92" stroke="#dc2626" strokeWidth="4" />
      <circle cx="50" cy="36" r="7" fill="#fde68a" stroke="#7f1d1d" strokeWidth="2.5" />
    </Svg>
  )
}

function Tractor({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <rect x="20" y="22" width="30" height="30" rx="4" fill="#bae6fd" stroke="#166534" strokeWidth="4" />
      <path d="M14 52 H86 V70 H14 Z" fill="#16a34a" stroke="#166534" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M54 40 H82 V52 H54 Z" fill="#16a34a" stroke="#166534" strokeWidth="3.5" />
      <path d="M74 40 V24" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
      <circle cx="30" cy="74" r="18" fill="#1f2937" stroke="#111827" strokeWidth="3" />
      <circle cx="30" cy="74" r="8" fill="#facc15" />
      <circle cx="74" cy="80" r="12" fill="#1f2937" stroke="#111827" strokeWidth="3" />
      <circle cx="74" cy="80" r="5" fill="#facc15" />
    </Svg>
  )
}

function Egg({ size }: SpriteProps) {
  return (
    <Svg size={size}>
      <ellipse cx="50" cy="88" rx="30" ry="6" fill="#000" opacity="0.12" />
      <path d="M50 8 Q80 10 82 56 Q82 88 50 90 Q18 88 18 56 Q20 10 50 8 Z" fill="#fffbeb" stroke="#a16207" strokeWidth="3.5" />
      <ellipse cx="36" cy="38" rx="6" ry="12" fill="#fff" transform="rotate(15 36 38)" />
    </Svg>
  )
}

function Sheep({ size }: SpriteProps) {
  const puffs = [
    [26, 44],
    [40, 34],
    [58, 34],
    [72, 44],
    [76, 60],
    [62, 70],
    [42, 70],
    [24, 60],
  ]
  return (
    <Svg size={size}>
      <path d="M34 72 V92 M46 74 V92 M58 74 V92 M68 72 V92" stroke="#1f2937" strokeWidth="5" strokeLinecap="round" />
      {puffs.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="14" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.5" />
      ))}
      <ellipse cx="50" cy="52" rx="26" ry="20" fill="#f8fafc" />
      <ellipse cx="50" cy="52" rx="15" ry="17" fill="#1f2937" />
      <ellipse cx="34" cy="46" rx="7" ry="4" fill="#1f2937" transform="rotate(-25 34 46)" />
      <ellipse cx="66" cy="46" rx="7" ry="4" fill="#1f2937" transform="rotate(25 66 46)" />
      <circle cx="44" cy="48" r="3.5" fill="#fff" />
      <circle cx="56" cy="48" r="3.5" fill="#fff" />
      <path d="M45 60 Q50 64 55 60" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="50" cy="34" r="8" fill="#f8fafc" />
    </Svg>
  )
}

function Fence({ size }: SpriteProps) {
  const posts = [14, 38, 62, 86]
  return (
    <Svg size={size}>
      <rect x="6" y="40" width="88" height="12" rx="3" fill="#d97706" stroke="#78350f" strokeWidth="3" />
      <rect x="6" y="64" width="88" height="12" rx="3" fill="#d97706" stroke="#78350f" strokeWidth="3" />
      {posts.map((x) => (
        <path key={x} d={`M${x - 8} 90 V26 L${x} 16 L${x + 8} 26 V90 Z`} fill="#fbbf24" stroke="#78350f" strokeWidth="3" strokeLinejoin="round" />
      ))}
      <path d="M2 92 H98" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />
    </Svg>
  )
}

// Food pictures come from the theme's own food art.
const FoodArt = (kind: number) =>
  function Food({ size }: SpriteProps) {
    return <FoodSprite size={size} kind={kind} />
  }

const Mushroom = FoodArt(1)
const Acorn = FoodArt(2)
const FarmCarrot = FoodArt(0)
const Corn = FoodArt(2)

export const PICTURES: Record<ThemeName, Picture[]> = {
  forest: [
    { id: 'tree', word: 'tree', Art: Tree },
    { id: 'mushroom', word: 'mushroom', Art: Mushroom },
    { id: 'acorn', word: 'acorn', Art: Acorn },
    { id: 'owl', word: 'owl', Art: Owl },
    { id: 'leaf', word: 'leaf', Art: Leaf },
    { id: 'bunny', word: 'bunny', Art: ForestBunny },
    { id: 'flower', word: 'flower', Art: FlowerArt },
    { id: 'log', word: 'log', Art: Log },
    { id: 'pinecone', word: 'pinecone', Art: Pinecone },
    { id: 'bird', word: 'bird', Art: Bird },
    { id: 'moon', word: 'moon', Art: Moon },
    { id: 'frog', word: 'frog', Art: Frog },
  ],
  space: [
    { id: 'rocket', word: 'rocket', Art: Rocket },
    { id: 'planet', word: 'planet', Art: Planet },
    { id: 'star', word: 'star', Art: SpaceShinyStar },
    { id: 'moon', word: 'moon', Art: Moon },
    { id: 'alien', word: 'alien', Art: SpaceAlien },
    { id: 'comet', word: 'comet', Art: SpaceComet },
    { id: 'ufo', word: 'UFO', Art: Ufo },
    { id: 'satellite', word: 'satellite', Art: Satellite },
    { id: 'helmet', word: 'helmet', Art: Helmet },
    { id: 'sun', word: 'sun', Art: Sun },
    { id: 'crater', word: 'crater', Art: ObstacleArt },
    { id: 'telescope', word: 'telescope', Art: Telescope },
  ],
  farm: [
    { id: 'cow', word: 'cow', Art: Cow },
    { id: 'pig', word: 'pig', Art: FarmPiglet },
    { id: 'chick', word: 'chick', Art: Chick },
    { id: 'barn', word: 'barn', Art: Barn },
    { id: 'tractor', word: 'tractor', Art: Tractor },
    { id: 'apple', word: 'apple', Art: TreatArt },
    { id: 'carrot', word: 'carrot', Art: FarmCarrot },
    { id: 'egg', word: 'egg', Art: Egg },
    { id: 'sheep', word: 'sheep', Art: Sheep },
    { id: 'corn', word: 'corn', Art: Corn },
    { id: 'fence', word: 'fence', Art: Fence },
    { id: 'sun', word: 'sun', Art: FarmSunStar },
  ],
}
