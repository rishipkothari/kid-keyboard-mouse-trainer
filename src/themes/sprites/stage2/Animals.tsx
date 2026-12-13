// === SPRITES: Stage 2 "animal" for Wake the Animal ===
// Forest: an owl. Space: a little alien. Farm: a piglet.
// Each draws both faces: `.s2-asleep` parts show by default; inside [data-awake="true"] the `.s2-awake` parts show instead.
import type { SpriteProps } from '../../themes'
import './sprites.css'

const INK = '#1f2937'

/** Closed, sleepy eyes: two soft downward curves. */
function SleepyEyes({ lx, rx, y, w }: { lx: number; rx: number; y: number; w: number }) {
  return (
    <g className="s2-asleep">
      {[lx, rx].map((x) => (
        <path
          key={x}
          d={`M${x - w} ${y} Q${x} ${y + w * 0.8} ${x + w} ${y}`}
          stroke={INK}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      ))}
    </g>
  )
}

/** Big round open eyes with shiny highlights. */
function OpenEyes({ lx, rx, y, r }: { lx: number; rx: number; y: number; r: number }) {
  return (
    <g className="s2-awake">
      {[lx, rx].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth="1.5" />
          <circle cx={x} cy={y + r * 0.1} r={r * 0.6} fill={INK} />
          <circle cx={x + r * 0.25} cy={y - r * 0.25} r={r * 0.25} fill="#fff" />
        </g>
      ))}
    </g>
  )
}

export function ForestOwl({ theme, size }: SpriteProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      {/* ear tufts and a leaf */}
      <path d="M24 28 L20 8 L38 20 Z" fill="#7c5a3c" />
      <path d="M76 28 L80 8 L62 20 Z" fill="#7c5a3c" />
      <path d="M62 12 C66 2 78 2 80 6 C76 14 68 16 62 12 Z" fill={theme.accent} stroke="#14532d" strokeWidth="1.2" />
      {/* body */}
      <path d="M50 12 C76 12 86 34 86 58 C86 82 70 94 50 94 C30 94 14 82 14 58 C14 34 24 12 50 12 Z" fill="#9a6b45" />
      <ellipse cx="50" cy="68" rx="22" ry="22" fill="#f3e3c3" />
      <path d="M40 62 l4 4 l4 -4 M52 62 l4 4 l4 -4 M44 74 l4 4 l4 -4 M56 74 l4 4 l4 -4" stroke="#c8a77a" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* wings: down while asleep, up and waving when awake */}
      <g className="s2-asleep">
        <path d="M16 50 C8 62 12 78 22 84 C24 70 24 60 16 50 Z" fill="#7c5a3c" />
        <path d="M84 50 C92 62 88 78 78 84 C76 70 76 60 84 50 Z" fill="#7c5a3c" />
      </g>
      <g className="s2-awake">
        <path d="M16 52 C2 46 -2 30 4 24 C14 32 20 40 16 52 Z" fill="#7c5a3c" />
        <path d="M84 52 C98 46 102 30 96 24 C86 32 80 40 84 52 Z" fill="#7c5a3c" />
      </g>
      {/* face discs, eyes and beak */}
      <circle cx="37" cy="40" r="14" fill="#f3e3c3" />
      <circle cx="63" cy="40" r="14" fill="#f3e3c3" />
      <SleepyEyes lx={37} rx={63} y={40} w={7} />
      <OpenEyes lx={37} rx={63} y={40} r={10} />
      <path d="M45 50 L55 50 L50 60 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="27" cy="54" r="4" fill="#fb7185" opacity="0.45" />
      <circle cx="73" cy="54" r="4" fill="#fb7185" opacity="0.45" />
      {/* feet */}
      <path d="M38 93 l-4 5 M42 94 l0 5 M46 93 l4 5 M58 93 l-4 5 M62 94 l0 5 M66 93 l4 5" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function SpaceAlien({ theme, size }: SpriteProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      {/* antennae with glowing tips */}
      <path d="M38 24 Q30 12 24 8 M62 24 Q70 12 76 8" stroke="#4ade80" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="8" r="6" fill={theme.accent} />
      <circle cx="76" cy="8" r="6" fill={theme.accent} />
      <circle cx="22" cy="6" r="2" fill="#fff" opacity="0.8" />
      <circle cx="74" cy="6" r="2" fill="#fff" opacity="0.8" />
      {/* arms: resting while asleep, waving when awake */}
      <g className="s2-asleep">
        <path d="M18 66 Q8 74 16 82" stroke="#86efac" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M82 66 Q92 74 84 82" stroke="#86efac" strokeWidth="8" fill="none" strokeLinecap="round" />
      </g>
      <g className="s2-awake">
        <path d="M18 62 Q6 52 8 38" stroke="#86efac" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M82 62 Q94 52 92 38" stroke="#86efac" strokeWidth="8" fill="none" strokeLinecap="round" />
      </g>
      {/* body */}
      <path d="M50 18 C78 18 86 40 86 62 C86 84 70 94 50 94 C30 94 14 84 14 62 C14 40 22 18 50 18 Z" fill="#86efac" />
      <ellipse cx="50" cy="76" rx="20" ry="13" fill="#bbf7d0" />
      <circle cx="28" cy="34" r="4" fill={theme.accent} opacity="0.6" />
      <circle cx="74" cy="30" r="3" fill={theme.accent} opacity="0.6" />
      <circle cx="78" cy="78" r="3.5" fill={theme.accent} opacity="0.6" />
      {/* face */}
      <SleepyEyes lx={38} rx={62} y={48} w={8} />
      <OpenEyes lx={38} rx={62} y={46} r={11} />
      <path className="s2-asleep" d="M46 64 Q50 67 54 64" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path className="s2-awake" d="M40 62 Q50 74 60 62 Z" fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="26" cy="58" r="4.5" fill="#f9a8d4" opacity="0.9" />
      <circle cx="74" cy="58" r="4.5" fill="#f9a8d4" opacity="0.9" />
    </svg>
  )
}

export function FarmPiglet({ theme, size }: SpriteProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      {/* ears, with a bow on one */}
      <path d="M20 34 L16 8 L42 22 Z" fill="#f472b6" stroke="#db2777" strokeWidth="2" strokeLinejoin="round" />
      <path d="M80 34 L84 8 L58 22 Z" fill="#f472b6" stroke="#db2777" strokeWidth="2" strokeLinejoin="round" />
      <path d="M78 14 L68 8 L68 20 Z M78 14 L88 8 L88 20 Z" fill={theme.accent} stroke="#92400e" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="78" cy="14" r="3" fill={theme.accent} stroke="#92400e" strokeWidth="1.5" />
      {/* curly tail */}
      <path d="M86 70 q8 -2 6 -8 q-2 -4 -5 0 q-2 4 4 6" stroke="#f472b6" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* legs peek out below; body and head */}
      <path d="M30 84 L30 97 M42 86 L42 98 M58 86 L58 98 M70 84 L70 97" stroke="#f472b6" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="50" cy="60" rx="38" ry="34" fill="#f9a8d4" />
      <SleepyEyes lx={36} rx={64} y={46} w={7} />
      <OpenEyes lx={36} rx={64} y={44} r={9} />
      {/* snout */}
      <ellipse cx="50" cy="62" rx="15" ry="11" fill="#f472b6" stroke="#db2777" strokeWidth="2" />
      <ellipse cx="45" cy="62" rx="3" ry="4.5" fill="#9d174d" />
      <ellipse cx="55" cy="62" rx="3" ry="4.5" fill="#9d174d" />
      <path className="s2-asleep" d="M45 79 Q50 82 55 79" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path className="s2-awake" d="M42 77 Q50 88 58 77 Z" fill="#9d174d" stroke="#9d174d" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="26" cy="62" r="5" fill="#fb7185" opacity="0.5" />
      <circle cx="74" cy="62" r="5" fill="#fb7185" opacity="0.5" />
    </svg>
  )
}
