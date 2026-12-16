// === GAME ICONS ===
// Simple card icons for the home grid, drawn in the theme's colors.
import type { GameId } from '../games/registry'

const stroke = { stroke: 'currentColor', strokeWidth: 3, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

function Icon({ id }: { id: GameId }) {
  switch (id) {
    case 'touch':
      return (
        <>
          <circle cx="40" cy="40" r="28" {...stroke} strokeOpacity="0.35" strokeDasharray="4 6" />
          <path d="M40 12 A28 28 0 0 1 66 50" stroke="var(--accent)" strokeWidth="5" fill="none" strokeLinecap="round" />
          <ellipse cx="40" cy="36" rx="7" ry="10" fill="currentColor" />
          <circle cx="40" cy="46" r="6" fill="#fde047" />
        </>
      )
    case 'firefly':
      return (
        <>
          <circle cx="40" cy="52" r="20" fill="var(--accent)" opacity="0.35" />
          <ellipse cx="40" cy="40" rx="8" ry="12" fill="currentColor" />
          <circle cx="40" cy="52" r="7" fill="#fde047" />
          <path d="M14 18 L24 28 L20 30 Z" fill="currentColor" />
          <path d="M60 20 Q52 26 48 32" {...stroke} strokeDasharray="3 5" />
        </>
      )
    case 'click':
      return (
        <>
          {/* a still friend in its circle, and a mouse pointer clicking it */}
          <circle cx="36" cy="36" r="24" {...stroke} strokeOpacity="0.35" strokeDasharray="4 6" />
          <circle cx="36" cy="36" r="16" fill="var(--accent)" />
          <circle cx="31" cy="33" r="3" fill="currentColor" />
          <circle cx="41" cy="33" r="3" fill="currentColor" />
          <path d="M30 41 Q36 46 42 41" {...stroke} strokeWidth={2.5} />
          <path d="M50 48 L50 74 L56 67 L61 77 L66 75 L61 65 L70 65 Z" fill="currentColor" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
          <path d="M58 40 L62 34 M66 46 L73 44 M48 38 L46 31" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
        </>
      )
    case 'clickmove':
      return (
        <>
          {/* a friend floating along a dashed path, and a pointer chasing it */}
          <path d="M8 62 Q22 30 40 40 T70 20" {...stroke} strokeOpacity="0.45" strokeDasharray="3 5" />
          <circle cx="58" cy="24" r="14" fill="var(--accent)" />
          <circle cx="54" cy="22" r="2.5" fill="currentColor" />
          <circle cx="62" cy="22" r="2.5" fill="currentColor" />
          <path d="M53 28 Q58 32 63 28" {...stroke} strokeWidth={2} />
          <path d="M22 46 L22 72 L28 65 L33 75 L38 73 L33 63 L42 63 Z" fill="currentColor" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
        </>
      )
    case 'animal':
      return (
        <>
          <circle cx="40" cy="44" r="22" fill="var(--accent)" />
          <path d="M28 44 Q32 48 36 44 M44 44 Q48 48 52 44" {...stroke} />
          <text x="58" y="22" fontSize="14" fontWeight="800" fill="currentColor">z</text>
          <text x="66" y="12" fontSize="10" fontWeight="800" fill="currentColor">z</text>
        </>
      )
    case 'monster':
      return (
        <>
          <rect x="18" y="18" width="44" height="48" rx="20" fill="var(--accent)" />
          <circle cx="32" cy="34" r="5" fill="currentColor" />
          <circle cx="48" cy="34" r="5" fill="currentColor" />
          <ellipse cx="40" cy="52" rx="12" ry="7" fill="currentColor" />
        </>
      )
    case 'climb':
      return (
        <>
          {/* a ladder, with a mouse wheel and an up arrow beside it */}
          <path d="M18 74 V8 M38 74 V8" {...stroke} />
          <path d="M18 18 H38 M18 32 H38 M18 46 H38 M18 60 H38" {...stroke} strokeWidth={4} stroke="var(--accent)" />
          <rect x="50" y="34" width="22" height="36" rx="11" {...stroke} />
          <rect x="58" y="40" width="6" height="12" rx="3" fill="var(--accent)" />
          <path d="M61 26 V8 M54 15 L61 8 L68 15" {...stroke} />
        </>
      )
    case 'bee':
      return (
        <>
          <ellipse cx="30" cy="28" rx="10" ry="7" fill="#e0f2fe" opacity="0.8" />
          <ellipse cx="50" cy="28" rx="10" ry="7" fill="#e0f2fe" opacity="0.8" />
          <ellipse cx="40" cy="44" rx="18" ry="13" fill="#facc15" />
          <path d="M34 32 V56 M44 32 V56" stroke="#1f2937" strokeWidth="5" />
          <circle cx="24" cy="44" r="6" fill="#1f2937" />
        </>
      )
    case 'keys':
      return (
        <>
          <rect x="16" y="16" width="48" height="48" rx="10" fill="var(--accent)" />
          <rect x="16" y="16" width="48" height="40" rx="10" fill="currentColor" opacity="0.15" />
          <text x="40" y="47" fontSize="28" fontWeight="900" textAnchor="middle" fill="var(--accent-text)">A</text>
        </>
      )
    case 'drops':
      return (
        <>
          {/* a leaf with a letter, drifting down */}
          <path d="M14 14 Q20 20 24 26" {...stroke} strokeOpacity="0.4" strokeDasharray="3 5" />
          <path d="M44 6 Q68 24 64 46 Q60 64 44 72 Q28 64 24 46 Q20 24 44 6 Z" fill="var(--accent)" transform="rotate(-10 44 40)" />
          <text x="44" y="52" fontSize="28" fontWeight="900" textAnchor="middle" fill="var(--accent-text)">A</text>
          <path d="M18 74 H70" {...stroke} strokeOpacity="0.5" />
        </>
      )
    case 'peekaboo':
      return (
        <>
          {/* a critter peeking out of a hole with a letter sign */}
          <ellipse cx="33" cy="12" rx="4" ry="10" fill="currentColor" opacity="0.9" />
          <ellipse cx="47" cy="12" rx="4" ry="10" fill="currentColor" opacity="0.9" />
          <circle cx="40" cy="26" r="13" fill="currentColor" opacity="0.9" />
          <circle cx="35" cy="24" r="2.5" fill="var(--accent-text)" />
          <circle cx="45" cy="24" r="2.5" fill="var(--accent-text)" />
          <rect x="22" y="34" width="36" height="28" rx="6" fill="var(--accent)" />
          <text x="40" y="56" fontSize="22" fontWeight="900" textAnchor="middle" fill="var(--accent-text)">B</text>
          <path d="M8 66 Q40 52 72 66 Q40 80 8 66 Z" fill="currentColor" opacity="0.35" />
          <path d="M10 66 Q40 76 70 66" {...stroke} />
        </>
      )
    case 'spell':
      return (
        <>
          <text x="40" y="40" fontSize="22" fontWeight="900" textAnchor="middle" fill="currentColor">CAT</text>
          <path d="M18 52 H30 M34 52 H46 M50 52 H62" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" />
        </>
      )
    case 'stars':
      return (
        <>
          <path d="M40 10 l5 10 11 1.5 -8 7.5 2 11 -10 -5.5 -10 5.5 2 -11 -8 -7.5 11 -1.5z" fill="#facc15" />
          <path d="M40 46 V58 M32 50 V60 M48 50 V60" {...stroke} strokeDasharray="2 4" />
          <text x="40" y="74" fontSize="12" fontWeight="800" textAnchor="middle" fill="currentColor">sun</text>
        </>
      )
    case 'count':
      return (
        <>
          {/* three dots like a die, and the 3 key */}
          <rect x="8" y="10" width="40" height="40" rx="10" {...stroke} />
          <circle cx="18" cy="20" r="5" fill="var(--accent)" />
          <circle cx="28" cy="30" r="5" fill="var(--accent)" />
          <circle cx="38" cy="40" r="5" fill="var(--accent)" />
          <rect x="42" y="40" width="30" height="30" rx="7" fill="var(--accent)" />
          <text x="57" y="63" fontSize="22" fontWeight="900" textAnchor="middle" fill="var(--accent-text)">3</text>
        </>
      )
    case 'code':
      return (
        <>
          {/* a door with a code sign above it */}
          <rect x="16" y="6" width="48" height="20" rx="5" fill="var(--accent)" />
          <text x="40" y="22" fontSize="15" fontWeight="900" textAnchor="middle" fill="var(--accent-text)">1 2</text>
          <path d="M24 76 V44 A16 16 0 0 1 56 44 V76" {...stroke} />
          <circle cx="49" cy="60" r="3" fill="currentColor" />
          <rect x="62" y="48" width="12" height="16" rx="2" fill="currentColor" opacity="0.6" />
        </>
      )
    case 'arrows':
      return (
        <>
          {/* the inverted-T arrow keys, the right arrow lit */}
          <rect x="29" y="14" width="22" height="22" rx="5" {...stroke} />
          <rect x="4" y="40" width="22" height="22" rx="5" {...stroke} />
          <rect x="29" y="40" width="22" height="22" rx="5" {...stroke} />
          <rect x="54" y="40" width="22" height="22" rx="5" fill="var(--accent)" />
          <path d="M40 30 V20 M35 25 L40 20 L45 25" {...stroke} strokeWidth={2.5} />
          <path d="M21 51 H9 M14 46 L9 51 L14 56" {...stroke} strokeWidth={2.5} />
          <path d="M40 46 V56 M35 51 L40 56 L45 51" {...stroke} strokeWidth={2.5} />
          <path d="M59 51 H71 M66 46 L71 51 L66 56" stroke="var(--accent-text)" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 72 Q40 64 66 72" {...stroke} strokeDasharray="3 5" />
        </>
      )
    case 'pick':
      return (
        <>
          {/* a grid of pictures, one in the highlight box */}
          {[14, 40].map((y) =>
            [8, 30, 52].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="18" height="18" rx="4" fill="currentColor" opacity="0.3" />),
          )}
          <rect x="27" y="11" width="24" height="24" rx="6" stroke="var(--accent)" strokeWidth="4" fill="none" />
          <circle cx="39" cy="23" r="5" fill="var(--accent)" />
          <rect x="22" y="64" width="36" height="12" rx="4" {...stroke} />
          <text x="40" y="73.5" fontSize="8" fontWeight="900" textAnchor="middle" fill="currentColor">Enter</text>
        </>
      )
  }
}

export function GameIcon({ id, size = 80 }: { id: GameId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      <Icon id={id} />
    </svg>
  )
}
