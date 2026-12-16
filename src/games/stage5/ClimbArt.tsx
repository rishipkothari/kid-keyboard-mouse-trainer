// === Climb art: the tree, the rocket gantry and the barn, drawn to fit any number of rungs ===
// One tall SVG per theme. Heights are measured up from the world's bottom (see climb.ts) and
// flipped to SVG coordinates with `Y`. The climber and the friend at the top are HTML sprites on top.
import { memo, type CSSProperties } from 'react'
import type { Theme } from '../../themes/themes'
import { feetY, type ClimbLayout } from './climb'

interface SceneProps {
  theme: Theme
  layout: ClimbLayout
  /** World width */
  width: number
  /** x of the ladder's middle */
  cx: number
}

/** Seeded random, so the decorations stay put between renders. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** Small things scattered up the sides (leaves, stars, clouds), so climbing visibly moves past them. */
function sideSpots(layout: ClimbLayout, width: number, cx: number, seed: number, keepOut: [number, number]) {
  const rand = seeded(seed)
  const spots: { x: number; y: number; s: number }[] = []
  for (let y = layout.ground + 120; y < layout.height - 60; y += 70 + rand() * 50) {
    const left = rand() < 0.5
    const x = left ? 20 + rand() * Math.max(10, cx + keepOut[0] - 60) : cx + keepOut[1] + 40 + rand() * Math.max(10, width - cx - keepOut[1] - 80)
    spots.push({ x, y, s: 0.7 + rand() * 0.6 })
  }
  return spots
}

export const ClimbScene = memo(function ClimbScene({ theme, layout, width, cx }: SceneProps) {
  const Scene = theme.name === 'space' ? SpaceScene : theme.name === 'farm' ? FarmScene : ForestScene
  return (
    <svg
      className="pointer-events-none absolute inset-0"
      width={width}
      height={layout.height}
      viewBox={`0 0 ${width} ${layout.height}`}
      aria-hidden="true"
    >
      <Scene theme={theme} layout={layout} width={width} cx={cx} />
    </svg>
  )
})

function rungHeights(layout: ClimbLayout): number[] {
  return Array.from({ length: layout.rungs }, (_, i) => feetY(layout, i + 1))
}

// --- Forest: a big tree with planks nailed on, and a treehouse in the leaves ---

function ForestScene({ theme, layout, width, cx }: SceneProps) {
  const H = layout.height
  const Y = (y: number) => H - y
  const topY = feetY(layout, layout.rungs)
  const leaves = sideSpots(layout, width, cx, 11, [-90, 90])
  const branches = rungHeights(layout).filter((_, i) => i % 3 === 1 && i < layout.rungs - 2)
  return (
    <>
      {/* falling-leaf specks on the sides */}
      {leaves.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${Y(l.y)}) rotate(${(i * 47) % 360}) scale(${l.s})`} opacity="0.55">
          <path d="M0 -10 Q9 0 0 10 Q-9 0 0 -10 Z" fill={i % 3 ? '#7ec850' : '#fbbf24'} />
        </g>
      ))}
      {/* ground */}
      <ellipse cx={cx} cy={Y(layout.ground - 18)} rx={Math.min(width * 0.45, 320)} ry="40" fill="#1f4a2c" />
      <ellipse cx={cx} cy={Y(layout.ground - 10)} rx="150" ry="22" fill="#2f6b3f" />
      {/* roots */}
      <path
        d={`M${cx - 50} ${Y(layout.ground + 30)} Q${cx - 70} ${Y(layout.ground - 6)} ${cx - 110} ${Y(layout.ground - 14)} L${cx - 40} ${Y(layout.ground - 10)} Z`}
        fill="#6b3f22"
      />
      <path
        d={`M${cx + 50} ${Y(layout.ground + 30)} Q${cx + 70} ${Y(layout.ground - 6)} ${cx + 110} ${Y(layout.ground - 14)} L${cx + 40} ${Y(layout.ground - 10)} Z`}
        fill="#6b3f22"
      />
      {/* side branches with leaf clumps */}
      {branches.map((y, i) => {
        const dir = i % 2 ? 1 : -1
        const bx = cx + dir * 150
        return (
          <g key={y}>
            <path d={`M${cx} ${Y(y - 30)} Q${cx + dir * 90} ${Y(y)} ${bx} ${Y(y + 40)}`} stroke="#6b3f22" strokeWidth="16" fill="none" strokeLinecap="round" />
            <circle cx={bx} cy={Y(y + 60)} r="44" fill="#2f7d3c" />
            <circle cx={bx + dir * 30} cy={Y(y + 40)} r="32" fill="#3f9b4c" />
            <circle cx={bx - dir * 26} cy={Y(y + 80)} r="28" fill="#4cae58" />
          </g>
        )
      })}
      {/* trunk */}
      <rect x={cx - 48} y={Y(topY + 10)} width="96" height={topY + 10 - layout.ground + 30} rx="20" fill="#7c4a2a" />
      <rect x={cx - 48} y={Y(topY + 10)} width="26" height={topY + 10 - layout.ground + 30} rx="13" fill="#8f5a35" />
      {Array.from({ length: Math.floor((topY - layout.ground) / 90) }, (_, i) => {
        const y = layout.ground + 45 + i * 90
        const x = cx + ((i * 37) % 50) - 25
        return <path key={i} d={`M${x} ${Y(y)} q6 -20 0 -40`} stroke="#5b3519" strokeWidth="4" fill="none" strokeLinecap="round" />
      })}
      {/* wooden planks: the rungs */}
      {rungHeights(layout).map((y) => (
        <g key={y}>
          <rect x={cx - 64} y={Y(y) - 7} width="128" height="15" rx="5" fill="#d29a5c" stroke="#5b3519" strokeWidth="3" />
          <circle cx={cx - 52} cy={Y(y) + 0.5} r="2.6" fill="#5b3519" />
          <circle cx={cx + 52} cy={Y(y) + 0.5} r="2.6" fill="#5b3519" />
        </g>
      ))}
      {/* the leafy crown */}
      {[
        [-150, 150, 90, '#2f7d3c'],
        [150, 170, 95, '#2f7d3c'],
        [0, 220, 110, '#3f9b4c'],
        [-90, 250, 80, '#4cae58'],
        [110, 260, 85, '#4cae58'],
        [260, 120, 70, '#3f9b4c'],
      ].map(([dx, dy, r, fill], i) => (
        <circle key={i} cx={cx + (dx as number)} cy={Y(topY + (dy as number))} r={r} fill={fill as string} />
      ))}
      {/* treehouse: floor, walls, roof and a round window */}
      <rect x={cx + 70} y={Y(topY + 120)} width="150" height="120" rx="6" fill="#b7793f" stroke="#5b3519" strokeWidth="4" />
      {[30, 60, 90].map((d) => (
        <path key={d} d={`M${cx + 70} ${Y(topY + d)} h150`} stroke="#8f5a35" strokeWidth="3" />
      ))}
      <path d={`M${cx + 54} ${Y(topY + 116)} L${cx + 145} ${Y(topY + 190)} L${cx + 236} ${Y(topY + 116)} Z`} fill="#b45309" stroke="#5b3519" strokeWidth="4" strokeLinejoin="round" />
      <circle cx={cx + 185} cy={Y(topY + 80)} r="16" fill="#fde68a" stroke="#5b3519" strokeWidth="4" />
      <rect x={cx - 80} y={Y(topY) - 2} width="320" height="20" rx="6" fill="#d29a5c" stroke="#5b3519" strokeWidth="4" />
      {/* braces under the floor, back to the trunk */}
      <path d={`M${cx + 200} ${Y(topY) + 16} L${cx + 44} ${Y(topY - 120)}`} stroke="#6b3f22" strokeWidth="10" strokeLinecap="round" />
      <path d={`M${cx - 70} ${Y(topY) + 16} L${cx - 44} ${Y(topY - 40)}`} stroke="#6b3f22" strokeWidth="10" strokeLinecap="round" />
      <circle cx={cx - 140} cy={Y(topY + 40)} r="9" fill={theme.accent} opacity="0.6" />
    </>
  )
}

// --- Space: a launch tower ladder beside a tall rocket with its hatch open at the top ---

function SpaceScene({ theme, layout, width, cx }: SceneProps) {
  const H = layout.height
  const Y = (y: number) => H - y
  const topY = feetY(layout, layout.rungs)
  const stars = sideSpots(layout, width, cx, 5, [-60, 240])
  const rx0 = cx + 70
  const rw = 140
  const rocketTop = topY + 140
  const railTop = topY + 70
  return (
    <>
      {stars.map((s, i) =>
        i % 5 === 0 ? (
          <circle key={i} cx={s.x} cy={Y(s.y)} r={10 * s.s} fill={i % 2 ? '#f472b6' : '#38bdf8'} opacity="0.5" />
        ) : (
          <path
            key={i}
            d="M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z"
            transform={`translate(${s.x} ${Y(s.y)}) scale(${s.s})`}
            fill="#fef9c3"
            opacity="0.8"
          />
        ),
      )}
      {/* moon ground with craters */}
      <ellipse cx={cx + 70} cy={Y(layout.ground - 30)} rx={Math.min(width * 0.48, 360)} ry="54" fill="#64748b" />
      <ellipse cx={cx - 120} cy={Y(layout.ground - 16)} rx="34" ry="9" fill="#475569" />
      <ellipse cx={cx + 250} cy={Y(layout.ground - 24)} rx="26" ry="7" fill="#475569" />
      {/* rocket body */}
      <rect x={rx0} y={Y(rocketTop)} width={rw} height={rocketTop - layout.ground + 10} rx="22" fill="#e5e7eb" stroke="#64748b" strokeWidth="4" />
      <rect x={rx0 + rw - 34} y={Y(rocketTop)} width="30" height={rocketTop - layout.ground + 10} rx="15" fill="#cbd5e1" />
      {Array.from({ length: Math.floor((topY - layout.ground) / 220) }, (_, i) => (
        <rect key={i} x={rx0} y={Y(layout.ground + 150 + i * 220)} width={rw} height="22" fill={theme.accent} opacity="0.85" />
      ))}
      {/* fins and flame-less nozzle on the ground */}
      <path d={`M${rx0} ${Y(layout.ground + 140)} L${rx0 - 46} ${Y(layout.ground - 4)} L${rx0} ${Y(layout.ground + 20)} Z`} fill={theme.accent} stroke="#6d28d9" strokeWidth="3" />
      <path d={`M${rx0 + rw} ${Y(layout.ground + 140)} L${rx0 + rw + 46} ${Y(layout.ground - 4)} L${rx0 + rw} ${Y(layout.ground + 20)} Z`} fill={theme.accent} stroke="#6d28d9" strokeWidth="3" />
      {/* nose cone and porthole */}
      <path d={`M${rx0} ${Y(rocketTop - 10)} Q${rx0 + rw / 2} ${Y(rocketTop + 190)} ${rx0 + rw} ${Y(rocketTop - 10)} Z`} fill={theme.accent} stroke="#6d28d9" strokeWidth="4" />
      <circle cx={rx0 + rw / 2} cy={Y(topY + 210)} r="22" fill="#38bdf8" stroke="#64748b" strokeWidth="5" />
      <circle cx={rx0 + rw / 2 - 7} cy={Y(topY + 217)} r="6" fill="#fff" opacity="0.8" />
      {/* open hatch at the top of the ladder */}
      <rect x={rx0 + 18} y={Y(topY + 130)} width="104" height="130" rx="18" fill="#1e1b4b" stroke="#64748b" strokeWidth="5" />
      <rect x={rx0 + 18} y={Y(topY + 130)} width="104" height="130" rx="18" fill="#fde68a" opacity="0.18" />
      <path d={`M${rx0 + 18} ${Y(topY + 120)} l-40 -14 v104 l40 14 Z`} fill="#cbd5e1" stroke="#64748b" strokeWidth="4" strokeLinejoin="round" />
      {/* walkway from the tower into the hatch */}
      <rect x={cx - 60} y={Y(topY) - 4} width={rx0 - cx + 140} height="14" rx="4" fill="#94a3b8" stroke="#475569" strokeWidth="3" />
      {/* tower: lattice behind, then rails and rungs */}
      {Array.from({ length: layout.rungs }, (_, i) => {
        const y0 = feetY(layout, i)
        const y1 = y0 + layout.spacing
        return (
          <path
            key={i}
            d={`M${cx - 44} ${Y(y0)} L${cx + 44} ${Y(y1)} M${cx + 44} ${Y(y0)} L${cx - 44} ${Y(y1)}`}
            stroke="#475569"
            strokeWidth="4"
            opacity="0.7"
          />
        )
      })}
      {[-44, 44].map((dx) => (
        <rect key={dx} x={cx + dx - 6} y={Y(railTop)} width="12" height={railTop - layout.ground + 20} rx="5" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
      ))}
      {rungHeights(layout).map((y) => (
        <rect key={y} x={cx - 50} y={Y(y) - 6} width="100" height="12" rx="5" fill="#e2e8f0" stroke="#475569" strokeWidth="3" />
      ))}
      {/* a blinking light on top of the tower */}
      <circle cx={cx - 44} cy={Y(railTop + 8)} r="8" fill="#f87171" className="animate-glow" />
    </>
  )
}

// --- Farm: a wooden ladder up the red barn to the hayloft door ---

function FarmScene({ theme, layout, width, cx }: SceneProps) {
  const H = layout.height
  const Y = (y: number) => H - y
  const topY = feetY(layout, layout.rungs)
  const clouds = sideSpots(layout, width, cx, 3, [-90, 270])
  const bx0 = cx - 40
  const bw = 290
  const wallTop = topY + 150
  const railTop = topY + 40
  return (
    <>
      {clouds.map((c, i) =>
        i % 3 === 2 ? (
          <path key={i} d={`M${c.x - 10} ${Y(c.y)} q10 -8 20 0 q10 -8 20 0`} stroke="#7c5a3c" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
        ) : (
          <g key={i} transform={`translate(${c.x} ${Y(c.y)}) scale(${c.s})`} fill="#fff" opacity="0.85">
            <ellipse cx="0" cy="0" rx="40" ry="16" />
            <circle cx="-14" cy="-10" r="16" />
            <circle cx="12" cy="-14" r="20" />
          </g>
        ),
      )}
      {/* grass */}
      <ellipse cx={cx + 100} cy={Y(layout.ground - 30)} rx={Math.min(width * 0.5, 380)} ry="50" fill="#86c06c" />
      {/* barn wall with planks */}
      <rect x={bx0} y={Y(wallTop)} width={bw} height={wallTop - layout.ground + 10} fill="#c2410c" stroke="#7c2d12" strokeWidth="5" />
      {Array.from({ length: Math.floor(bw / 36) }, (_, i) => (
        <path key={i} d={`M${bx0 + 36 * (i + 1)} ${Y(wallTop)} V${Y(layout.ground - 10)}`} stroke="#9a3412" strokeWidth="3" />
      ))}
      {/* big barn door with the white X */}
      <g stroke="#fff7ed" strokeWidth="9" fill="#b91c1c" strokeLinejoin="round">
        <rect x={bx0 + 120} y={Y(layout.ground + 170)} width="140" height="170" />
        <path d={`M${bx0 + 120} ${Y(layout.ground + 170)} L${bx0 + 260} ${Y(layout.ground)} M${bx0 + 260} ${Y(layout.ground + 170)} L${bx0 + 120} ${Y(layout.ground)}`} fill="none" />
      </g>
      {/* roof */}
      <path
        d={`M${bx0 - 30} ${Y(wallTop - 6)} L${bx0 + bw / 2} ${Y(wallTop + 130)} L${bx0 + bw + 30} ${Y(wallTop - 6)} Z`}
        fill="#7c2d12"
        stroke="#fff7ed"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      {/* hayloft opening with hay */}
      <rect x={cx + 50} y={Y(topY + 120)} width="160" height="120" fill="#3b1d0a" stroke="#fff7ed" strokeWidth="8" />
      <path d={`M${cx + 54} ${Y(topY)} q20 -30 40 -6 q20 -26 40 -4 q20 -28 40 -2 q16 -20 32 0 Z`} fill="#facc15" stroke="#ca8a04" strokeWidth="3" />
      <path d={`M${cx + 70} ${Y(topY + 22)} l6 -12 M${cx + 120} ${Y(topY + 26)} l-4 -14 M${cx + 170} ${Y(topY + 20)} l5 -12`} stroke="#ca8a04" strokeWidth="3" strokeLinecap="round" />
      {/* hay bale at the foot of the barn */}
      <rect x={bx0 + bw - 20} y={Y(layout.ground + 50)} width="80" height="56" rx="8" fill="#facc15" stroke="#ca8a04" strokeWidth="4" />
      {/* the ladder */}
      {[-40, 40].map((dx) => (
        <rect key={dx} x={cx + dx - 7} y={Y(railTop)} width="14" height={railTop - layout.ground + 20} rx="6" fill="#d97706" stroke="#78350f" strokeWidth="3" />
      ))}
      {rungHeights(layout).map((y) => (
        <rect key={y} x={cx - 46} y={Y(y) - 6} width="92" height="12" rx="5" fill="#f59e0b" stroke="#78350f" strokeWidth="3" />
      ))}
      <circle cx={bx0 + bw / 2} cy={Y(wallTop + 50)} r="18" fill={theme.accent} stroke="#fff7ed" strokeWidth="5" />
    </>
  )
}

/** Where the friend waits at the top, relative to the ladder's middle. */
export const FRIEND_DX = 130

/** A computer mouse with its wheel lit up, its ridges rolling and an arrow showing which way to scroll. */
export function MouseHint({ size = 150, direction = 'up' }: { size?: number; direction?: 'up' | 'down' }) {
  const up = direction === 'up'
  return (
    <svg width={(size * 140) / 120} height={size * 1.25} viewBox="0 0 140 150" aria-hidden="true" overflow="visible">
      <defs>
        <clipPath id="climb-wheel-clip">
          <rect x="51" y="24" width="18" height="40" rx="9" />
        </clipPath>
      </defs>
      {/* body */}
      <path d="M60 8 C88 8 100 30 100 70 C100 116 84 142 60 142 C36 142 20 116 20 70 C20 30 32 8 60 8 Z" fill="#f8fafc" stroke="#334155" strokeWidth="5" />
      <path d="M60 8 V64 M20 64 H100" stroke="#334155" strokeWidth="4" fill="none" opacity="0.5" />
      {/* the wheel, glowing, with ridges that roll down */}
      <rect x="45" y="18" width="30" height="52" rx="15" fill="var(--accent)" className="climb-wheel-glow" />
      <rect x="51" y="24" width="18" height="40" rx="9" fill="#475569" />
      <g clipPath="url(#climb-wheel-clip)">
        <g className={up ? 'climb-wheel-roll-up' : 'climb-wheel-roll'}>
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x="51" y={8 + i * 10} width="18" height="4" rx="2" fill="#cbd5e1" />
          ))}
        </g>
      </g>
      {/* arrow: the way to scroll, beside the mouse so it reads clearly */}
      {up ? (
        <g className="climb-arrow-up">
          <path d="M118 112 V58" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round" />
          <path d="M102 74 L118 54 L134 74" stroke="var(--accent)" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : (
        <g className="climb-arrow">
          <path d="M118 42 V96" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round" />
          <path d="M102 80 L118 100 L134 80" stroke="var(--accent)" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  )
}

/** Little stars that burst out around the climber at the top. */
export function Sparkles({ size }: { size: number }) {
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2" data-testid="climb-sparkles">
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2
        const r = size * (0.8 + (i % 2) * 0.35)
        return (
          <svg
            key={i}
            width="28"
            height="28"
            viewBox="-10 -10 20 20"
            className="climb-sparkle absolute"
            style={
              {
                left: -14,
                top: -14,
                '--dx': `${Math.cos(a) * r}px`,
                '--dy': `${Math.sin(a) * r}px`,
                animationDelay: `${(i % 3) * 0.08}s`,
              } as CSSProperties
            }
          >
            <path d="M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z" fill={i % 2 ? '#fde047' : 'var(--accent)'} />
          </svg>
        )
      })}
    </div>
  )
}
