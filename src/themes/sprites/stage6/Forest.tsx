// === SPRITES: Stage 6 forest: a frog on a lily pad (Click the Frog) and a floating leaf (Catch the Leaf) ===
// The frog's body is in `.c6-body` so the game can make it hop while the lily pad stays put.
import type { SpriteProps } from '../../themes'
import { Face, INK } from './Face'

export function ForestFrog({ size }: SpriteProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      {/* lily pad with its notch, and a little flower */}
      <g className="c6-pad">
        <path d="M50 78 L65.8 63.9 A46 15 0 1 1 50 63 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" strokeLinejoin="round" />
        <path d="M50 79 L22 76 M50 79 L78 76 M50 79 L36 88 M50 79 L66 88" stroke="#15803d" strokeWidth="1.5" opacity="0.6" />
        <g transform="translate(86 74)">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-5" rx="3.5" ry="6" fill="#f9a8d4" stroke="#db2777" strokeWidth="0.8" transform={`rotate(${a})`} />
          ))}
          <circle r="3" fill="#fde047" />
        </g>
      </g>
      <g className="c6-body">
        {/* back legs folded at the sides */}
        <ellipse cx="22" cy="66" rx="12" ry="9" fill="#65a30d" stroke="#3f6212" strokeWidth="2" />
        <ellipse cx="78" cy="66" rx="12" ry="9" fill="#65a30d" stroke="#3f6212" strokeWidth="2" />
        {/* body and belly */}
        <ellipse cx="50" cy="56" rx="30" ry="22" fill="#84cc16" stroke="#3f6212" strokeWidth="2" />
        <ellipse cx="50" cy="64" rx="18" ry="12" fill="#ecfccb" />
        {/* front feet */}
        <path d="M36 76 q-4 4 -8 3 M36 76 q-1 5 -4 7 M36 76 q2 5 1 8" stroke="#3f6212" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M64 76 q4 4 8 3 M64 76 q1 5 4 7 M64 76 q-2 5 -1 8" stroke="#3f6212" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* eye bumps on top of the head */}
        <circle cx="35" cy="36" r="13" fill="#84cc16" stroke="#3f6212" strokeWidth="2" />
        <circle cx="65" cy="36" r="13" fill="#84cc16" stroke="#3f6212" strokeWidth="2" />
        <ellipse cx="50" cy="46" rx="22" ry="8" fill="#84cc16" />
        <Face x={50} y={35} r={9} gap={15} cheeks="#f472b6" />
        {/* wide frog smile over the plain one */}
        <path d="M32 52 Q50 62 68 52" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="30" cy="50" r="1.5" fill="#3f6212" />
        <circle cx="70" cy="50" r="1.5" fill="#3f6212" />
      </g>
    </svg>
  )
}

export const LEAF_COLORS = [
  { fill: '#84cc16', edge: '#3f6212' },
  { fill: '#fb923c', edge: '#9a3412' },
  { fill: '#facc15', edge: '#a16207' },
  { fill: '#f87171', edge: '#991b1b' },
] as const

export function LeafArt({ size, variant = 0 }: { size: number; variant?: number }) {
  const c = LEAF_COLORS[variant % LEAF_COLORS.length]
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      <g transform="rotate(-24 50 50)">
        {/* stem */}
        <path d="M50 88 Q48 96 42 100" stroke={c.edge} strokeWidth="4" fill="none" strokeLinecap="round" />
        {/* the leaf, with a wavy edge */}
        <path
          d="M50 4 C62 12 70 14 76 26 C84 32 86 44 84 54 C86 66 76 78 66 82 C60 88 54 88 50 90 C46 88 40 88 34 82 C24 78 14 66 16 54 C14 44 16 32 24 26 C30 14 38 12 50 4 Z"
          fill={c.fill}
          stroke={c.edge}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* veins */}
        <path d="M50 10 V88 M50 30 L34 22 M50 30 L66 22 M50 70 L32 66 M50 70 L68 66" stroke={c.edge} strokeWidth="2" opacity="0.45" strokeLinecap="round" fill="none" />
        <ellipse cx="38" cy="30" rx="6" ry="10" fill="#fff" opacity="0.25" transform="rotate(-30 38 30)" />
      </g>
      <Face x={50} y={46} r={7.5} gap={12} open />
    </svg>
  )
}

export function ForestLeaf({ size }: SpriteProps) {
  return <LeafArt size={size} />
}
