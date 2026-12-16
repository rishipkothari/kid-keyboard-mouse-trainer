// === SUCCESS BURST ===
// The shared "you got it!" flourish at the spot of every success: an expanding ring, a ring of
// sparks and a few twinkling stars. Games pass the spot to onSuccess (page coordinates); the shell
// draws it on top of the game, so every game gets the same celebration for free.
import { useMemo, type CSSProperties } from 'react'
import './burst.css'

export interface BurstAt {
  id: number
  /** px within the play area */
  x: number
  y: number
}

const COLORS = ['#facc15', '#f472b6', '#60a5fa', '#4ade80', '#fb923c', '#c084fc']
export const BURST_MS = 900

function OneBurst({ x, y }: { x: number; y: number }) {
  const sparks = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + Math.random() * 0.25
        const d = 70 + Math.random() * 60
        return { dx: Math.cos(a) * d, dy: Math.sin(a) * d, color: COLORS[i % COLORS.length], size: 7 + Math.random() * 7, star: i % 4 === 0 }
      }),
    [],
  )
  return (
    <div className="pointer-events-none absolute" style={{ left: x, top: y }} data-testid="success-burst">
      <span className="burst-ring absolute rounded-full border-[6px] border-(--accent)" />
      <span className="burst-ring burst-ring-2 absolute rounded-full border-4 border-white/80" />
      {sparks.map((s, i) =>
        s.star ? (
          <svg
            key={i}
            className="burst-spark absolute"
            width="26"
            height="26"
            viewBox="-10 -10 20 20"
            style={{ '--dx': `${s.dx}px`, '--dy': `${s.dy}px` } as CSSProperties}
          >
            <path d="M0 -9 L2.6 -2.6 L9 0 L2.6 2.6 L0 9 L-2.6 2.6 L-9 0 L-2.6 -2.6 Z" fill={s.color} />
          </svg>
        ) : (
          <span
            key={i}
            className="burst-spark absolute rounded-full"
            style={
              {
                width: s.size,
                height: s.size,
                background: s.color,
                boxShadow: `0 0 8px ${s.color}`,
                '--dx': `${s.dx}px`,
                '--dy': `${s.dy}px`,
              } as CSSProperties
            }
          />
        ),
      )}
    </div>
  )
}

export function SuccessBursts({ bursts }: { bursts: BurstAt[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {bursts.map((b) => (
        <OneBurst key={b.id} x={b.x} y={b.y} />
      ))}
    </div>
  )
}
