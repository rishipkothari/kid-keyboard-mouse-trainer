// === SPRITES: Stage 3 monster (Feed the Monster) ===
// One friendly monster per theme: forest moss monster, space alien blob, farm straw-hat muncher.
// Mood: 'open' (hungry, mouth open), 'excited' (food is close: wider mouth, big eyes), 'chomp' (happy munching).
import type { ReactNode } from 'react'
import { useTheme } from '../../ThemeContext'
import type { SpriteProps, ThemeName } from '../../themes'

export type MonsterMood = 'open' | 'excited' | 'chomp'

/** Where the mouth's center sits in the monster art, as a fraction of its size (viewBox 200). */
export const MONSTER_MOUTH = { x: 0.5, y: 0.64 } as const

interface MonsterProps extends SpriteProps {
  mood?: MonsterMood
}

interface Look {
  body: string
  belly: string
  outline: string
  cheek: string
  /** Drawn behind the body (antenna, feet extras) */
  back?: ReactNode
  /** Drawn on top of the body, under the face (spots, patches) */
  marks?: ReactNode
  /** Drawn on top of everything (hat, leaves) */
  top?: ReactNode
  /** Eye x positions and radii */
  eyes: { x: number; y: number; r: number }[]
}

const MOUTH_X = 100
const MOUTH_Y = 128

function Eye({ x, y, r, mood }: { x: number; y: number; r: number; mood: MonsterMood }) {
  if (mood === 'chomp') {
    // Happy closed eyes: ^ ^
    return (
      <path
        d={`M${x - r * 0.75} ${y + r * 0.2} Q${x} ${y - r * 0.9} ${x + r * 0.75} ${y + r * 0.2}`}
        stroke="#2a1a2e"
        strokeWidth={r * 0.32}
        fill="none"
        strokeLinecap="round"
      />
    )
  }
  const big = mood === 'excited' ? 1.12 : 1
  const pr = r * 0.48 * big
  return (
    <g>
      <circle cx={x} cy={y} r={r * big} fill="#fff" stroke="#2a1a2e" strokeOpacity="0.25" strokeWidth="2" />
      {/* Looking down and left, toward the food */}
      <circle cx={x - r * 0.22} cy={y + r * 0.18} r={pr} fill="#2a1a2e" />
      <circle cx={x - r * 0.38} cy={y - r * 0.02} r={pr * 0.38} fill="#fff" />
      <circle cx={x - r * 0.05} cy={y + r * 0.36} r={pr * 0.16} fill="#fff" />
    </g>
  )
}

function Mouth({ mood, cheek }: { mood: MonsterMood; cheek: string }) {
  if (mood === 'chomp') {
    return (
      <g>
        <circle cx="62" cy="124" r="14" fill={cheek} opacity="0.75" />
        <circle cx="138" cy="124" r="14" fill={cheek} opacity="0.75" />
        <path d="M70 122 Q100 150 130 122" stroke="#3b0a1e" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M94 136 L100 144 L106 136" fill="#fff" />
        {/* crumbs */}
        <circle cx="72" cy="150" r="3" fill="#fbbf24" />
        <circle cx="128" cy="154" r="2.5" fill="#fbbf24" />
      </g>
    )
  }
  const ry = mood === 'excited' ? 38 : 31
  const rx = mood === 'excited' ? 46 : 42
  return (
    <g>
      <ellipse cx={MOUTH_X} cy={MOUTH_Y} rx={rx + 4} ry={ry + 4} fill="#000" opacity="0.12" />
      <ellipse cx={MOUTH_X} cy={MOUTH_Y} rx={rx} ry={ry} fill="#3b0a1e" />
      <ellipse cx={MOUTH_X} cy={MOUTH_Y + ry * 0.55} rx={rx * 0.58} ry={ry * 0.38} fill="#fb7185" />
      <path d={`M${MOUTH_X - 20} ${MOUTH_Y - ry + 2} h12 l-6 11 z`} fill="#fff" strokeLinejoin="round" />
      <path d={`M${MOUTH_X + 8} ${MOUTH_Y - ry + 2} h12 l-6 11 z`} fill="#fff" strokeLinejoin="round" />
    </g>
  )
}

const BODY = 'M100 26 C152 26 184 64 184 114 C184 162 150 186 100 186 C50 186 16 162 16 114 C16 64 48 26 100 26 Z'

function MonsterBase({ size, mood = 'open', look }: { size: number; mood?: MonsterMood; look: Look }) {
  const armUp = mood !== 'open'
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" overflow="visible">
      {look.back}
      {/* feet */}
      <ellipse cx="66" cy="186" rx="24" ry="11" fill={look.outline} />
      <ellipse cx="134" cy="186" rx="24" ry="11" fill={look.outline} />
      {/* arms */}
      <path
        d={armUp ? 'M24 112 Q4 92 8 70' : 'M24 118 Q6 128 10 150'}
        stroke={look.body}
        strokeWidth="18"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={armUp ? 'M176 112 Q196 92 192 70' : 'M176 118 Q194 128 190 150'}
        stroke={look.body}
        strokeWidth="18"
        fill="none"
        strokeLinecap="round"
      />
      <path d={BODY} fill={look.body} stroke={look.outline} strokeWidth="4" />
      <ellipse cx="100" cy="140" rx="58" ry="42" fill={look.belly} opacity="0.85" />
      {look.marks}
      {look.eyes.map((e, i) => (
        <Eye key={i} {...e} mood={mood} />
      ))}
      <Mouth mood={mood} cheek={look.cheek} />
      {look.top}
    </svg>
  )
}

const FOREST: Look = {
  body: '#6cbf4f',
  belly: '#b5e59a',
  outline: '#3f7f2e',
  cheek: '#f9a8d4',
  eyes: [
    { x: 70, y: 76, r: 20 },
    { x: 130, y: 76, r: 20 },
  ],
  marks: (
    <g fill="#4f9d3a" opacity="0.8">
      <circle cx="40" cy="100" r="7" />
      <circle cx="52" cy="84" r="4" />
      <circle cx="162" cy="96" r="6" />
      <circle cx="150" cy="114" r="4" />
      <circle cx="44" cy="150" r="5" />
    </g>
  ),
  top: (
    <g>
      <path d="M100 30 Q98 14 104 6" stroke="#3f7f2e" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M102 14 Q80 -2 68 12 Q86 22 102 14 Z" fill="#84cc16" stroke="#3f7f2e" strokeWidth="2" />
      <path d="M103 10 Q122 -6 136 6 Q120 20 103 10 Z" fill="#a3e635" stroke="#3f7f2e" strokeWidth="2" />
      {/* tiny mushroom friend on the head */}
      <rect x="140" y="34" width="7" height="10" rx="3" fill="#fef3c7" />
      <path d="M134 36 Q143 22 152 36 Z" fill="#ef4444" />
      <circle cx="140" cy="31" r="1.6" fill="#fff" />
      <circle cx="146" cy="30" r="1.4" fill="#fff" />
    </g>
  ),
}

const SPACE: Look = {
  body: '#a78bfa',
  belly: '#ddd6fe',
  outline: '#6d28d9',
  cheek: '#f0abfc',
  eyes: [
    { x: 64, y: 82, r: 16 },
    { x: 100, y: 68, r: 20 },
    { x: 136, y: 82, r: 16 },
  ],
  back: (
    <g>
      <path d="M78 34 Q70 14 58 8" stroke="#6d28d9" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M122 34 Q130 14 142 8" stroke="#6d28d9" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="58" cy="8" r="9" fill="#67e8f9" />
      <circle cx="142" cy="8" r="9" fill="#67e8f9" />
      <circle cx="55" cy="5" r="3" fill="#fff" opacity="0.8" />
      <circle cx="139" cy="5" r="3" fill="#fff" opacity="0.8" />
    </g>
  ),
  marks: (
    <g fill="#c4b5fd">
      <circle cx="36" cy="112" r="8" />
      <circle cx="166" cy="108" r="7" />
      <circle cx="48" cy="148" r="5" />
      <circle cx="156" cy="146" r="5" />
      <circle cx="146" cy="44" r="4" />
    </g>
  ),
}

const FARM: Look = {
  body: '#fb923c',
  belly: '#fed7aa',
  outline: '#c2410c',
  cheek: '#f87171',
  eyes: [
    { x: 70, y: 80, r: 19 },
    { x: 130, y: 80, r: 19 },
  ],
  marks: (
    <g>
      {/* denim patch with stitches */}
      <rect x="140" y="136" width="30" height="26" rx="4" fill="#60a5fa" transform="rotate(-8 155 149)" />
      <rect
        x="144"
        y="140"
        width="22"
        height="18"
        rx="2"
        fill="none"
        stroke="#dbeafe"
        strokeWidth="2"
        strokeDasharray="4 3"
        transform="rotate(-8 155 149)"
      />
      <circle cx="40" cy="104" r="5" fill="#f97316" />
      <circle cx="50" cy="118" r="3" fill="#f97316" />
    </g>
  ),
  top: (
    <g>
      {/* straw tufts */}
      <path d="M40 46 l-16 -6 M42 52 l-18 2 M160 46 l16 -6 M158 52 l18 2" stroke="#eab308" strokeWidth="4" strokeLinecap="round" />
      {/* straw hat */}
      <ellipse cx="100" cy="44" rx="76" ry="14" fill="#facc15" stroke="#a16207" strokeWidth="3" />
      <path d="M62 44 Q64 8 100 8 Q136 8 138 44 Z" fill="#fde047" stroke="#a16207" strokeWidth="3" />
      <path d="M64 34 Q100 42 136 34 L137 42 Q100 50 63 42 Z" fill="#ef4444" />
      <path d="M78 20 l6 10 M96 14 l2 12 M116 16 l-4 12" stroke="#ca8a04" strokeWidth="2" strokeLinecap="round" />
      <circle cx="128" cy="38" r="6" fill="#fff" />
      <circle cx="128" cy="38" r="2.5" fill="#facc15" />
    </g>
  ),
}

const LOOKS: Record<ThemeName, Look> = { forest: FOREST, space: SPACE, farm: FARM }

export function ForestMonster(props: MonsterProps) {
  return <MonsterBase size={props.size} mood={props.mood} look={FOREST} />
}
export function SpaceMonster(props: MonsterProps) {
  return <MonsterBase size={props.size} mood={props.mood} look={SPACE} />
}
export function FarmMonster(props: MonsterProps) {
  return <MonsterBase size={props.size} mood={props.mood} look={FARM} />
}

/** The current theme's monster, with a mood. */
export function MonsterSprite({ size, mood = 'open' }: { size: number; mood?: MonsterMood }) {
  const theme = useTheme()
  return <MonsterBase size={size} mood={mood} look={LOOKS[theme.name]} />
}
