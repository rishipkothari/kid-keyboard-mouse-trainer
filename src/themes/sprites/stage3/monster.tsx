// === SPRITES: Stage 3 hungry animal (Feed the Monster) ===
// One hungry friend per theme: a forest brown bear, a little green space alien in a spacesuit
// collar, and a pink farm pig at its wooden trough. (The sprite is still named 'monster'.)
// Mood: 'open' (hungry, mouth open), 'excited' (food is close: wider mouth, big eyes), 'chomp' (happy munching).
import type { ReactNode } from 'react'
import { useTheme } from '../../ThemeContext'
import type { SpriteProps, ThemeName } from '../../themes'

export type MonsterMood = 'open' | 'excited' | 'chomp'

/** Where the mouth's center sits in the art, as a fraction of its size (viewBox 200). */
export const MONSTER_MOUTH = { x: 0.5, y: 0.64 } as const

/** What each theme's hungry friend is called in prompts ("Drag the food to the bear!"). */
export const MONSTER_NAME: Record<ThemeName, string> = {
  forest: 'bear',
  space: 'alien',
  farm: 'pig',
}

interface MonsterProps extends SpriteProps {
  mood?: MonsterMood
}

const MOUTH_X = 100
const MOUTH_Y = 128
const INK = '#2a1a2e'

function Eye({ x, y, r, mood }: { x: number; y: number; r: number; mood: MonsterMood }) {
  if (mood === 'chomp') {
    // Happy closed eyes: ^ ^
    return (
      <path
        d={`M${x - r * 0.75} ${y + r * 0.2} Q${x} ${y - r * 0.9} ${x + r * 0.75} ${y + r * 0.2}`}
        stroke={INK}
        strokeWidth={r * 0.32}
        fill="none"
        strokeLinecap="round"
      />
    )
  }
  const big = mood === 'excited' ? 1.12 : 1
  const pr = r * 0.52 * big
  return (
    <g>
      <circle cx={x} cy={y} r={r * big} fill="#fff" stroke={INK} strokeOpacity="0.35" strokeWidth="2" />
      {/* Looking down and left, toward the food */}
      <circle cx={x - r * 0.22} cy={y + r * 0.18} r={pr} fill={INK} />
      <circle cx={x - r * 0.38} cy={y - r * 0.04} r={pr * 0.4} fill="#fff" />
      <circle cx={x - r * 0.05} cy={y + r * 0.38} r={pr * 0.16} fill="#fff" />
    </g>
  )
}

type Teeth = 'fangs' | 'buck' | 'none'

function Mouth({ mood, cheek, teeth, scale = 1 }: { mood: MonsterMood; cheek: string; teeth: Teeth; scale?: number }) {
  if (mood === 'chomp') {
    return (
      <g>
        <circle cx="58" cy="122" r="14" fill={cheek} opacity="0.75" />
        <circle cx="142" cy="122" r="14" fill={cheek} opacity="0.75" />
        <path d="M72 124 Q100 152 128 124" stroke="#3b0a1e" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M100 138 q-7 12 0 14 q7 -2 0 -14" fill="#fb7185" />
        {/* crumbs */}
        <circle cx="74" cy="152" r="3.5" fill="#fbbf24" />
        <circle cx="126" cy="156" r="3" fill="#fbbf24" />
        <circle cx="114" cy="162" r="2.2" fill="#fbbf24" />
      </g>
    )
  }
  const ry = (mood === 'excited' ? 36 : 29) * scale
  const rx = (mood === 'excited' ? 42 : 38) * scale
  const top = MOUTH_Y - ry
  return (
    <g>
      <ellipse cx={MOUTH_X} cy={MOUTH_Y} rx={rx + 4} ry={ry + 4} fill="#000" opacity="0.12" />
      <ellipse cx={MOUTH_X} cy={MOUTH_Y} rx={rx} ry={ry} fill="#3b0a1e" />
      <ellipse cx={MOUTH_X} cy={MOUTH_Y + ry * 0.55} rx={rx * 0.58} ry={ry * 0.38} fill="#fb7185" />
      {teeth === 'fangs' && (
        <>
          <path d={`M${MOUTH_X - 20} ${top + 2} h11 l-5.5 10 z`} fill="#fff" />
          <path d={`M${MOUTH_X + 9} ${top + 2} h11 l-5.5 10 z`} fill="#fff" />
        </>
      )}
      {teeth === 'buck' && <rect x={MOUTH_X - 9} y={top + 1} width="18" height="11" rx="3" fill="#fff" />}
    </g>
  )
}

/** Two arms: down while waiting, up and reaching when the food is close or munching. */
function Arms({
  mood,
  color,
  outline,
  width = 20,
  paw,
}: {
  mood: MonsterMood
  color: string
  outline: string
  width?: number
  paw?: string
}) {
  const up = mood !== 'open'
  const left = up ? 'M30 120 Q8 100 12 74' : 'M30 124 Q10 134 14 156'
  const right = up ? 'M170 120 Q192 100 188 74' : 'M170 124 Q190 134 186 156'
  const ends = up
    ? [
        [12, 74],
        [188, 74],
      ]
    : [
        [14, 156],
        [186, 156],
      ]
  return (
    <g>
      {[left, right].map((d) => (
        <g key={d}>
          <path d={d} stroke={outline} strokeWidth={width + 7} fill="none" strokeLinecap="round" />
          <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {paw && ends.map(([x, y]) => <circle key={x} cx={x} cy={y} r={width * 0.32} fill={paw} />)}
    </g>
  )
}

function Svg({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" overflow="visible">
      {children}
    </svg>
  )
}

// --- forest: a friendly brown bear ---
const BEAR = {
  fur: '#a0652f',
  dark: '#5b3416',
  muzzle: '#f4c983',
  inner: '#f2b880',
}

function Bear({ size, mood }: { size: number; mood: MonsterMood }) {
  return (
    <Svg size={size}>
      {/* round ears */}
      {[44, 156].map((x) => (
        <g key={x}>
          <circle cx={x} cy="46" r="27" fill={BEAR.fur} stroke={BEAR.dark} strokeWidth="5" />
          <circle cx={x} cy="48" r="15" fill={BEAR.inner} />
        </g>
      ))}
      {/* feet */}
      {[64, 136].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="186" rx="26" ry="13" fill={BEAR.fur} stroke={BEAR.dark} strokeWidth="5" />
          <ellipse cx={x} cy="188" rx="12" ry="6" fill={BEAR.muzzle} />
        </g>
      ))}
      <Arms mood={mood} color={BEAR.fur} outline={BEAR.dark} width={22} paw={BEAR.muzzle} />
      {/* head and body in one round shape */}
      <path
        d="M100 26 C154 26 186 62 186 112 C186 162 152 188 100 188 C48 188 14 162 14 112 C14 62 46 26 100 26 Z"
        fill={BEAR.fur}
        stroke={BEAR.dark}
        strokeWidth="5"
      />
      {/* fur tufts on top */}
      <path d="M88 30 q6 -10 12 0 q6 -10 12 0" stroke={BEAR.dark} strokeWidth="4" fill={BEAR.fur} strokeLinejoin="round" />
      {/* honey muzzle */}
      <ellipse cx="100" cy="124" rx="60" ry="50" fill={BEAR.muzzle} />
      <Eye x={66} y={70} r={17} mood={mood} />
      <Eye x={134} y={70} r={17} mood={mood} />
      {/* a leaf caught on one ear */}
      <path d="M160 26 Q176 6 192 16 Q180 34 160 26 Z" fill="#65a30d" stroke="#3f6212" strokeWidth="2.5" />
      <path d="M162 25 Q176 18 188 17" stroke="#3f6212" strokeWidth="2" fill="none" />
      <Mouth mood={mood} cheek="#f9a8a8" teeth="buck" scale={0.95} />
      {/* nose on top of the mouth */}
      <path d="M86 88 Q100 80 114 88 Q114 100 100 104 Q86 100 86 88 Z" fill={BEAR.dark} />
      <ellipse cx="95" cy="88" rx="5" ry="3" fill="#fff" opacity="0.55" />
    </Svg>
  )
}

// --- space: a little green alien in a spacesuit collar ---
const ALIEN = {
  skin: '#5fd68a',
  dark: '#15803d',
  belly: '#bbf7d0',
  suit: '#e2e8f0',
  suitDark: '#64748b',
}

function Alien({ size, mood }: { size: number; mood: MonsterMood }) {
  const glow = mood === 'open' ? '#67e8f9' : '#fde047'
  return (
    <Svg size={size}>
      {/* antennae with glowing tips */}
      <path d="M74 36 Q62 14 46 6" stroke={ALIEN.dark} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M126 36 Q138 14 154 6" stroke={ALIEN.dark} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M74 36 Q62 14 46 6" stroke={ALIEN.skin} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M126 36 Q138 14 154 6" stroke={ALIEN.skin} strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="46" cy="6" r="15" fill={glow} opacity="0.35" />
      <circle cx="154" cy="6" r="15" fill={glow} opacity="0.35" />
      <circle cx="46" cy="6" r="10" fill={glow} stroke="#0e7490" strokeWidth="2.5" />
      <circle cx="154" cy="6" r="10" fill={glow} stroke="#0e7490" strokeWidth="2.5" />
      <circle cx="43" cy="3" r="3" fill="#fff" />
      <circle cx="151" cy="3" r="3" fill="#fff" />
      <Arms mood={mood} color={ALIEN.skin} outline={ALIEN.dark} width={18} />
      {/* body: a rounded dome head */}
      <path
        d="M100 28 C156 28 184 66 184 112 C184 160 152 184 100 184 C48 184 16 160 16 112 C16 66 44 28 100 28 Z"
        fill={ALIEN.skin}
        stroke={ALIEN.dark}
        strokeWidth="5"
      />
      {/* freckle spots */}
      <g fill="#86efac">
        <circle cx="38" cy="104" r="7" />
        <circle cx="50" cy="88" r="4" />
        <circle cx="164" cy="100" r="6" />
        <circle cx="148" cy="44" r="4" />
      </g>
      {/* spacesuit collar ring with a star badge */}
      <path
        d="M30 160 Q100 196 170 160 L176 172 Q100 210 24 172 Z"
        fill={ALIEN.suit}
        stroke={ALIEN.suitDark}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="56" cy="178" r="3.5" fill={ALIEN.suitDark} />
      <circle cx="144" cy="178" r="3.5" fill={ALIEN.suitDark} />
      <path
        d="M100 172 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 z"
        fill="#facc15"
        stroke="#ca8a04"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* three eyes: a big one in the middle */}
      <Eye x={58} y={78} r={16} mood={mood} />
      <Eye x={100} y={64} r={21} mood={mood} />
      <Eye x={142} y={78} r={16} mood={mood} />
      <Mouth mood={mood} cheek="#f9a8d4" teeth="fangs" scale={0.92} />
    </Svg>
  )
}

// --- farm: a pink pig at its wooden trough ---
const PIG = {
  skin: '#f9a8c9',
  dark: '#db2777',
  snout: '#f472b6',
  nostril: '#9d174d',
}

function Pig({ size, mood, trough = true }: { size: number; mood: MonsterMood; trough?: boolean }) {
  return (
    <Svg size={size}>
      {/* floppy pointed ears */}
      <path d="M40 60 L22 10 L84 36 Z" fill={PIG.skin} stroke={PIG.dark} strokeWidth="5" strokeLinejoin="round" />
      <path d="M160 60 L178 10 L116 36 Z" fill={PIG.skin} stroke={PIG.dark} strokeWidth="5" strokeLinejoin="round" />
      <path d="M42 46 L32 22 L64 36 Z" fill={PIG.snout} />
      <path d="M158 46 L168 22 L136 36 Z" fill={PIG.snout} />
      {/* curly tail */}
      <path d="M180 122 q16 -4 12 -16 q-4 -8 -10 0 q-4 8 8 12" stroke={PIG.dark} strokeWidth="5" fill="none" strokeLinecap="round" />
      <Arms mood={mood} color={PIG.skin} outline={PIG.dark} width={20} paw={PIG.snout} />
      {/* body */}
      <path
        d="M100 30 C156 30 186 66 186 114 C186 160 152 184 100 184 C48 184 14 160 14 114 C14 66 44 30 100 30 Z"
        fill={PIG.skin}
        stroke={PIG.dark}
        strokeWidth="5"
      />
      <Eye x={66} y={66} r={16} mood={mood} />
      <Eye x={134} y={66} r={16} mood={mood} />
      <Mouth mood={mood} cheek="#fb7185" teeth="none" scale={0.92} />
      {/* snout, on top of the mouth's upper edge */}
      <ellipse cx="100" cy="94" rx="28" ry="19" fill={PIG.snout} stroke={PIG.dark} strokeWidth="4" />
      <ellipse cx="90" cy="94" rx="5" ry="8" fill={PIG.nostril} />
      <ellipse cx="110" cy="94" rx="5" ry="8" fill={PIG.nostril} />
      <ellipse cx="90" cy="86" rx="6" ry="3" fill="#fff" opacity="0.45" />
      {trough && <PigTrough />}
    </Svg>
  )
}

/** The pig's wooden trough, drawn in front of its feet. */
function PigTrough() {
  return (
    <g>
      <path d="M4 166 L196 166 L184 200 L16 200 Z" fill="#b7793f" stroke="#6b3d14" strokeWidth="5" strokeLinejoin="round" />
      <path d="M12 182 L188 182" stroke="#6b3d14" strokeWidth="3" />
      <path d="M58 168 v14 M128 184 v14 M94 184 v14" stroke="#8a5424" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="100" cy="166" rx="92" ry="6" fill="#facc15" />
      <circle cx="40" cy="162" r="5" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
      <circle cx="54" cy="160" r="4" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
      <circle cx="150" cy="161" r="5" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
      <path d="M160 162 l8 -9 4 3 -8 8 z" fill="#f97316" />
      {[30, 176].map((x) => (
        <circle key={x} cx={x} cy="174" r="3" fill="#6b3d14" />
      ))}
    </g>
  )
}

const ART: Record<ThemeName, (p: { size: number; mood: MonsterMood; trough: boolean }) => ReactNode> = {
  forest: Bear,
  space: Alien,
  farm: Pig,
}

export function ForestMonster(props: MonsterProps) {
  return <Bear size={props.size} mood={props.mood ?? 'open'} />
}
export function SpaceMonster(props: MonsterProps) {
  return <Alien size={props.size} mood={props.mood ?? 'open'} />
}
export function FarmMonster(props: MonsterProps) {
  return <Pig size={props.size} mood={props.mood ?? 'open'} />
}

/**
 * The current theme's hungry friend, with a mood. With foreground={false} the pig's trough is left
 * out, for a game that draws it separately (MonsterForeground) so it stays put while the pig hops.
 */
export function MonsterSprite({ size, mood = 'open', foreground = true }: { size: number; mood?: MonsterMood; foreground?: boolean }) {
  const theme = useTheme()
  const Art = ART[theme.name]
  return <Art size={size} mood={mood} trough={foreground} />
}

/**
 * Scenery the game draws in front of the animal, outside its munch hop: the pig's trough.
 * Same size and box as MonsterSprite.
 */
export function MonsterForeground({ size }: { size: number }) {
  const theme = useTheme()
  if (theme.name !== 'farm') return null
  return (
    <Svg size={size}>
      <PigTrough />
    </Svg>
  )
}
