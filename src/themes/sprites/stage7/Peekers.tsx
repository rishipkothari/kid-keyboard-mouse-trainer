// === SPRITES: Stage 7 peekers and their holes (Peekaboo Keys) ===
// A critter pops out of a hole holding up a sign with a letter: a forest bunny in a burrow,
// a space alien in a crater, a farm chick in a hay nest. The head is its own group
// (data-head) so the game can tilt it; `happy` closes the eyes into a cheer.
import { useId, type ComponentType, type ReactNode } from 'react'
import type { SpriteProps, ThemeName } from '../../themes'

export interface PeekerArtProps extends SpriteProps {
  /** The letter on the sign; without one the critter is drawn head only (for the HUD counter). */
  letter?: string
  happy?: boolean
}

/** viewBox of a peeker with its sign: 120 wide, 150 tall. */
export const PEEKER_ASPECT = 150 / 120

const HEAD_STYLE = { transformBox: 'fill-box', transformOrigin: '50% 95%' } as const

function Eyes({ cx, y, gap, r, happy, color = '#1f2937' }: { cx: number; y: number; gap: number; r: number; happy?: boolean; color?: string }) {
  if (happy) {
    return (
      <g stroke={color} strokeWidth={r * 0.7} fill="none" strokeLinecap="round">
        <path d={`M${cx - gap - r} ${y + 1} Q${cx - gap} ${y - r * 1.4} ${cx - gap + r} ${y + 1}`} />
        <path d={`M${cx + gap - r} ${y + 1} Q${cx + gap} ${y - r * 1.4} ${cx + gap + r} ${y + 1}`} />
      </g>
    )
  }
  return (
    <g>
      <circle cx={cx - gap} cy={y} r={r} fill={color} />
      <circle cx={cx + gap} cy={y} r={r} fill={color} />
      <circle cx={cx - gap + r * 0.35} cy={y - r * 0.4} r={r * 0.4} fill="#fff" />
      <circle cx={cx + gap + r * 0.35} cy={y - r * 0.4} r={r * 0.4} fill="#fff" />
    </g>
  )
}

/** The sign the critter holds up, with the letter big and dark on a light board. */
function Sign({ letter, board, edge }: { letter: string; board: string; edge: string }) {
  return (
    <g>
      <rect x="16" y="84" width="88" height="64" rx="14" fill={board} stroke={edge} strokeWidth="5" />
      <text
        x="60"
        y="133"
        textAnchor="middle"
        fontSize="50"
        fontWeight="900"
        fill="#1f2937"
        style={{ fontFamily: 'inherit' }}
        data-testid="peeker-letter"
      >
        {letter.toUpperCase()}
      </text>
    </g>
  )
}

function Frame({ size, letter, children }: { size: number; letter?: string; children: ReactNode }) {
  // Head only (no sign): a square crop around the head for small counter icons.
  return letter ? (
    <svg width={size} height={size * PEEKER_ASPECT} viewBox="0 0 120 150" overflow="visible">
      {children}
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="10 4 100 100" overflow="visible">
      {children}
    </svg>
  )
}

export function PeekBunny({ theme, size, letter, happy }: PeekerArtProps) {
  const furId = useId()
  return (
    <Frame size={size} letter={letter}>
      <defs>
        <radialGradient id={furId} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d6d3d1" />
        </radialGradient>
      </defs>
      {letter && <path d="M30 150 Q28 80 60 80 Q92 80 90 150 Z" fill={`url(#${furId})`} />}
      <g data-head="" style={HEAD_STYLE}>
        <g transform={happy ? 'rotate(-8 44 40)' : undefined}>
          <ellipse cx="44" cy="26" rx="10" ry="24" fill="#e7e5e4" transform="rotate(-12 44 26)" />
          <ellipse cx="44" cy="28" rx="5" ry="17" fill="#fda4af" transform="rotate(-12 44 28)" />
        </g>
        <g transform={happy ? 'rotate(8 76 40)' : undefined}>
          <ellipse cx="76" cy="26" rx="10" ry="24" fill="#e7e5e4" transform="rotate(12 76 26)" />
          <ellipse cx="76" cy="28" rx="5" ry="17" fill="#fda4af" transform="rotate(12 76 28)" />
        </g>
        <circle cx="60" cy="62" r="30" fill={`url(#${furId})`} />
        <path d="M60 34 Q70 22 80 30 Q70 40 60 34 Z" fill={theme.accent} />
        <Eyes cx={60} y={58} gap={12} r={7} happy={happy} />
        <circle cx="41" cy="70" r="5.5" fill="#fb7185" opacity="0.45" />
        <circle cx="79" cy="70" r="5.5" fill="#fb7185" opacity="0.45" />
        <path d="M55 68 Q60 73 65 68 Z" fill="#f472b6" />
        {happy ? (
          <path d="M52 75 Q60 86 68 75 Z" fill="#9f1239" />
        ) : (
          <path d="M53 75 Q56.5 78 60 75 Q63.5 78 67 75" stroke="#57534e" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        )}
      </g>
      {letter && (
        <>
          <Sign letter={letter} board="#fef3c7" edge="#92400e" />
          <ellipse cx="22" cy="88" rx="9" ry="7" fill="#f5f5f4" stroke="#d6d3d1" strokeWidth="1.5" />
          <ellipse cx="98" cy="88" rx="9" ry="7" fill="#f5f5f4" stroke="#d6d3d1" strokeWidth="1.5" />
        </>
      )}
    </Frame>
  )
}

export function PeekAlien({ theme, size, letter, happy }: PeekerArtProps) {
  const skinId = useId()
  return (
    <Frame size={size} letter={letter}>
      <defs>
        <radialGradient id={skinId} cx="40%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#bbf7d0" />
          <stop offset="100%" stopColor="#4ade80" />
        </radialGradient>
      </defs>
      {letter && <path d="M30 150 Q28 86 60 86 Q92 86 90 150 Z" fill={theme.accent} />}
      <g data-head="" style={HEAD_STYLE}>
        <path d="M46 34 Q38 18 30 14" stroke="#22c55e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M74 34 Q82 18 90 14" stroke="#22c55e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <circle cx="30" cy="14" r={happy ? 7 : 5.5} fill="#fde047" />
        <circle cx="90" cy="14" r={happy ? 7 : 5.5} fill="#fde047" />
        <ellipse cx="60" cy="58" rx="36" ry="30" fill={`url(#${skinId})`} />
        {happy ? (
          <Eyes cx={60} y={54} gap={14} r={6} happy color="#14532d" />
        ) : (
          <g>
            <circle cx="60" cy="52" r="14" fill="#fff" />
            <circle cx="61" cy="53" r="8.5" fill="#1e1b4b" />
            <circle cx="64" cy="49" r="3.2" fill="#fff" />
            <circle cx="38" cy="48" r="4.5" fill="#fff" />
            <circle cx="38.5" cy="48.5" r="2.7" fill="#1e1b4b" />
            <circle cx="82" cy="48" r="4.5" fill="#fff" />
            <circle cx="82.5" cy="48.5" r="2.7" fill="#1e1b4b" />
          </g>
        )}
        {happy ? (
          <path d="M48 70 Q60 84 72 70 Z" fill="#14532d" />
        ) : (
          <path d="M50 72 Q60 79 70 72" stroke="#14532d" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
        <circle cx="36" cy="66" r="4.5" fill="#f9a8d4" opacity="0.6" />
        <circle cx="84" cy="66" r="4.5" fill="#f9a8d4" opacity="0.6" />
      </g>
      {letter && (
        <>
          <Sign letter={letter} board="#f5f3ff" edge="#7c3aed" />
          <circle cx="20" cy="88" r="8" fill="#4ade80" stroke="#16a34a" strokeWidth="1.5" />
          <circle cx="100" cy="88" r="8" fill="#4ade80" stroke="#16a34a" strokeWidth="1.5" />
        </>
      )}
    </Frame>
  )
}

export function PeekChick({ theme, size, letter, happy }: PeekerArtProps) {
  return (
    <Frame size={size} letter={letter}>
      {letter && <path d="M26 150 Q24 80 60 80 Q96 80 94 150 Z" fill="#fde047" />}
      <g data-head="" style={HEAD_STYLE}>
        <path d="M54 28 Q56 12 62 24 Q66 10 70 26" stroke="#facc15" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="60" cy="60" r="32" fill="#fde047" />
        <Eyes cx={60} y={54} gap={12} r={6} happy={happy} />
        {happy ? (
          <g>
            <path d="M51 64 L69 64 L60 70 Z" fill={theme.accent} />
            <path d="M52 70 L68 70 L60 80 Z" fill="#ea580c" />
          </g>
        ) : (
          <path d="M51 64 L69 64 L60 75 Z" fill={theme.accent} />
        )}
        <circle cx="40" cy="68" r="5" fill="#fb7185" opacity="0.5" />
        <circle cx="80" cy="68" r="5" fill="#fb7185" opacity="0.5" />
      </g>
      {letter && (
        <>
          <Sign letter={letter} board="#ffffff" edge="#dc2626" />
          <path d="M8 96 Q10 80 26 84 Q30 94 18 98 Z" fill="#facc15" />
          <path d="M112 96 Q110 80 94 84 Q90 94 102 98 Z" fill="#facc15" />
        </>
      )}
    </Frame>
  )
}

// --- Holes: drawn in two layers so the critter slips in between ---
// Both layers share a 200 x 80 box. The hole's middle line is HOLE_LINE; the critter's
// window ends there, and the front layer covers everything below it.

export const HOLE_ASPECT = 80 / 200
export const HOLE_LINE = 36 / 80

interface HoleColors {
  mound: string
  rim: string
  hole: string
  deep: string
}

const HOLES: Record<ThemeName, HoleColors> = {
  forest: { mound: '#7c4a1e', rim: '#a16207', hole: '#1c1209', deep: '#0c0805' },
  space: { mound: '#4b4f86', rim: '#8b8fd1', hole: '#0b0b23', deep: '#05050f' },
  farm: { mound: '#eab308', rim: '#fde047', hole: '#6b4510', deep: '#3f2805' },
}

export function HoleBack({ theme, width }: { theme: ThemeName; width: number }) {
  const c = HOLES[theme]
  return (
    <svg width={width} height={width * HOLE_ASPECT} viewBox="0 0 200 80" overflow="visible" aria-hidden="true">
      <ellipse cx="100" cy="44" rx="98" ry="32" fill={c.mound} />
      <ellipse cx="100" cy="36" rx="74" ry="20" fill={c.rim} />
      <ellipse cx="100" cy="38" rx="66" ry="16" fill={c.hole} />
      <ellipse cx="100" cy="34" rx="50" ry="9" fill={c.deep} />
    </svg>
  )
}

export function HoleFront({ theme, width }: { theme: ThemeName; width: number }) {
  const c = HOLES[theme]
  // The mound's lower half, minus the hole's lower half: the near lip.
  const lip = 'M2 44 A98 32 0 0 0 198 44 L166 38 A66 16 0 0 1 34 38 Z'
  return (
    <svg width={width} height={width * HOLE_ASPECT} viewBox="0 0 200 80" overflow="visible" aria-hidden="true">
      <path d={lip} fill={c.mound} />
      <path d="M34 38 A66 16 0 0 0 166 38" stroke={c.rim} strokeWidth="6" fill="none" strokeLinecap="round" />
      {theme === 'forest' && (
        <g fill="#4d7c0f">
          {[16, 40, 150, 176].map((x, i) => (
            <path key={x} d={`M${x} ${62 + (i % 2) * 4} q2 -16 5 -2 q3 -18 5 0 q4 -14 4 2 Z`} />
          ))}
          <path d="M70 74 q2 -12 4 -1 q3 -14 4 0 Z M124 74 q2 -12 4 -1 q3 -14 4 0 Z" />
        </g>
      )}
      {theme === 'space' && (
        <g fill="#363a6e">
          <ellipse cx="40" cy="58" rx="9" ry="4" />
          <ellipse cx="150" cy="62" rx="12" ry="5" />
          <ellipse cx="100" cy="68" rx="6" ry="2.5" />
        </g>
      )}
      {theme === 'farm' && (
        <g stroke="#a16207" strokeWidth="2.2" strokeLinecap="round" opacity="0.8">
          <path d="M14 50 L36 58 M30 64 L58 62 M60 70 L80 64 M92 72 L116 68 M124 64 L146 70 M150 60 L174 62 M168 52 L188 48" />
          <path d="M22 60 L44 52 M76 72 L98 66 M134 70 L160 62" stroke="#fde047" />
        </g>
      )}
    </svg>
  )
}

export const PEEKER_ART: Record<ThemeName, ComponentType<PeekerArtProps>> = {
  forest: PeekBunny,
  space: PeekAlien,
  farm: PeekChick,
}
