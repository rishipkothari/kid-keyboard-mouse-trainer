// === SPRITES: Stage 6 space: a ringed planet (Click the Planet) and a little UFO (Catch the UFO) ===
// The UFO's beam is in `.c6-beam`, hidden until the game flashes it.
import type { SpriteProps } from '../../themes'
import { Face } from './Face'

export const PLANET_COLORS = [
  { body: '#f472b6', band: '#db2777', ring: '#fde68a' },
  { body: '#60a5fa', band: '#2563eb', ring: '#f0abfc' },
  { body: '#fb923c', band: '#c2410c', ring: '#a5f3fc' },
  { body: '#a78bfa', band: '#6d28d9', ring: '#fde68a' },
] as const

export function PlanetArt({ size, variant = 0 }: { size: number; variant?: number }) {
  const c = PLANET_COLORS[variant % PLANET_COLORS.length]
  const ring = 'rotate(-12 50 62)'
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      {/* back half of the ring, behind the planet */}
      <path d="M4 62 A46 12 0 0 1 96 62" transform={ring} stroke={c.ring} strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.85" />
      <circle cx="50" cy="50" r="32" fill={c.body} stroke={c.band} strokeWidth="2.5" />
      <path d="M24 30 Q50 25 76 30 M18 52 Q50 47 82 52" stroke={c.band} strokeWidth="5" fill="none" opacity="0.45" strokeLinecap="round" />
      <ellipse cx="38" cy="30" rx="9" ry="5" fill="#fff" opacity="0.35" transform="rotate(-30 38 30)" />
      <Face x={50} y={36} r={7.5} gap={11} open />
      {/* front half of the ring, over the planet */}
      <path d="M96 62 A46 12 0 0 1 4 62" transform={ring} stroke={c.ring} strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M96 62 A46 12 0 0 1 4 62" transform={ring} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5" strokeDasharray="8 14" />
    </svg>
  )
}

export function SpacePlanet({ size }: SpriteProps) {
  return <PlanetArt size={size} />
}

export function SpaceUfo({ theme, size }: SpriteProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      {/* tractor beam: shows when clicked */}
      <path className="c6-beam" d="M38 70 L62 70 L82 104 L18 104 Z" fill="#fde047" opacity="0" />
      {/* glass dome with a little alien inside */}
      <path d="M42 34 L37 20 M58 34 L63 20" stroke="#4ade80" strokeWidth="3" strokeLinecap="round" />
      <circle cx="37" cy="19" r="4.5" fill={theme.accent} />
      <circle cx="63" cy="19" r="4.5" fill={theme.accent} />
      <path d="M31 57 C31 26 69 26 69 57 Z" fill="#86efac" />
      <Face x={50} y={37} r={6.5} gap={9} open cheeks="#f9a8d4" />
      <path d="M21 57 A29 29 0 0 1 79 57 Z" fill="#bae6fd" fillOpacity="0.35" stroke="#7dd3fc" strokeWidth="2.5" />
      <path d="M28 42 A24 24 0 0 1 42 31" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.7" />
      {/* saucer */}
      <ellipse cx="50" cy="70" rx="20" ry="6" fill="#94a3b8" stroke="#64748b" strokeWidth="2" />
      <ellipse cx="50" cy="61" rx="48" ry="12" fill="#cbd5e1" stroke="#64748b" strokeWidth="2.5" />
      <ellipse cx="50" cy="57" rx="38" ry="3.5" fill="#e2e8f0" />
      {/* lights round the rim */}
      {[
        [12, 62, '#facc15'],
        [30, 67, '#f472b6'],
        [50, 69, '#4ade80'],
        [70, 67, '#60a5fa'],
        [88, 62, '#facc15'],
      ].map(([x, y, color], i) => (
        <circle key={i} className="c6-light" style={{ animationDelay: `${i * 0.2}s` }} cx={x} cy={y} r="4.2" fill={color as string} stroke="#fff" strokeWidth="1" />
      ))}
    </svg>
  )
}
