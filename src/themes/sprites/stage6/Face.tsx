// === Stage 6 sprite helpers: a big friendly face (eyes with shines, smile, rosy cheeks) ===

export const INK = '#1f2937'

interface FaceProps {
  /** Center between the eyes */
  x: number
  y: number
  /** Eye radius */
  r: number
  /** Half the distance between the eyes */
  gap: number
  /** Open, smiling mouth instead of a curve */
  open?: boolean
  cheeks?: string
}

export function Face({ x, y, r, gap, open = false, cheeks = '#fb7185' }: FaceProps) {
  const mouthY = y + r * 1.9
  const w = gap * 0.6
  return (
    <g>
      {[x - gap, x + gap].map((ex) => (
        <g key={ex}>
          <circle cx={ex} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth="1.5" />
          <circle cx={ex} cy={y + r * 0.12} r={r * 0.62} fill={INK} />
          <circle cx={ex + r * 0.24} cy={y - r * 0.2} r={r * 0.24} fill="#fff" />
        </g>
      ))}
      {open ? (
        <path
          d={`M${x - w} ${mouthY} Q${x} ${mouthY + w * 1.3} ${x + w} ${mouthY} Z`}
          fill="#9f1239"
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d={`M${x - w} ${mouthY} Q${x} ${mouthY + w * 0.9} ${x + w} ${mouthY}`}
          stroke={INK}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      )}
      <ellipse cx={x - gap - r * 0.9} cy={mouthY - r * 0.3} rx={r * 0.6} ry={r * 0.45} fill={cheeks} opacity="0.55" />
      <ellipse cx={x + gap + r * 0.9} cy={mouthY - r * 0.3} rx={r * 0.6} ry={r * 0.45} fill={cheeks} opacity="0.55" />
    </g>
  )
}
