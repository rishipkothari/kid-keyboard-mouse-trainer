// === SCENERY ===
// A calm backdrop behind every game, so the play area isn't a blank color: a moonlit pine forest,
// a moon surface under a ringed planet, a farm with hills and a barn. Low contrast, mostly along the
// bottom and in the corners, with only slow movement, so it never competes with the game's targets.
import { memo, useMemo } from 'react'
import { useTheme } from './ThemeContext'
import type { ThemeName } from './themes'
import './scenery.css'

/** Seeded random, so the scenery is the same every time a game opens. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function Band({ children }: { children: React.ReactNode }) {
  return (
    <svg
      className="absolute inset-x-0 bottom-0 h-[34%] w-full"
      viewBox="0 0 1200 300"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function Pine({ x, base, h, fill }: { x: number; base: number; h: number; fill: string }) {
  const w = h * 0.42
  return (
    <g fill={fill}>
      <rect x={x - h * 0.03} y={base - h * 0.12} width={h * 0.06} height={h * 0.14} />
      <path d={`M${x} ${base - h} L${x + w * 0.6} ${base - h * 0.55} L${x - w * 0.6} ${base - h * 0.55} Z`} />
      <path d={`M${x} ${base - h * 0.78} L${x + w * 0.8} ${base - h * 0.32} L${x - w * 0.8} ${base - h * 0.32} Z`} />
      <path d={`M${x} ${base - h * 0.55} L${x + w} ${base - h * 0.1} L${x - w} ${base - h * 0.1} Z`} />
    </g>
  )
}

function Forest() {
  const rand = seeded(7)
  const back = Array.from({ length: 16 }, (_, i) => ({ x: i * 80 + rand() * 40, h: 110 + rand() * 70 }))
  const front = Array.from({ length: 9 }, (_, i) => ({ x: i * 145 + 30 + rand() * 50, h: 150 + rand() * 80 }))
  const motes = Array.from({ length: 6 }, () => ({ left: 5 + rand() * 90, top: 15 + rand() * 55, delay: rand() * 6 }))
  return (
    <>
      <div className="absolute top-[6%] left-[7%] h-24 w-24 rounded-full bg-[#f0fdf4] opacity-[0.13] shadow-[0_0_80px_30px_rgba(240,253,244,0.08)]" />
      {motes.map((m, i) => (
        <span
          key={i}
          className="scn-drift absolute h-2 w-2 rounded-full bg-[#fde68a]"
          style={{ left: `${m.left}%`, top: `${m.top}%`, animationDelay: `${-m.delay}s`, boxShadow: '0 0 10px 3px rgba(253,230,138,0.5)' }}
        />
      ))}
      <Band>
        <path d="M0 190 Q150 140 320 175 T640 165 T960 170 T1200 160 V300 H0 Z" fill="#1f4632" />
        {back.map((t, i) => (
          <Pine key={i} x={t.x} base={230} h={t.h} fill="#1d4330" />
        ))}
        <path d="M0 250 Q200 220 420 245 T820 240 T1200 235 V300 H0 Z" fill="#163222" />
        {front.map((t, i) => (
          <Pine key={i} x={t.x} base={285} h={t.h} fill="#14301f" />
        ))}
        <rect x="0" y="280" width="1200" height="20" fill="#122b1b" />
      </Band>
    </>
  )
}

function Space() {
  const rand = seeded(11)
  const stars = Array.from({ length: 40 }, () => ({ left: rand() * 100, top: rand() * 62, size: 1.5 + rand() * 2.5, twinkle: rand() < 0.3, delay: rand() * 4 }))
  const craters = [
    { x: 140, y: 250, rx: 70, ry: 14 },
    { x: 420, y: 275, rx: 45, ry: 9 },
    { x: 650, y: 238, rx: 34, ry: 7 },
    { x: 860, y: 268, rx: 80, ry: 15 },
    { x: 1090, y: 240, rx: 40, ry: 8 },
    { x: 300, y: 222, rx: 22, ry: 5 },
  ]
  return (
    <>
      {stars.map((s, i) => (
        <span
          key={i}
          className={`absolute rounded-full bg-white ${s.twinkle ? 'scn-twinkle' : ''}`}
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, opacity: 0.55, animationDelay: `${s.delay}s` }}
        />
      ))}
      {/* A ringed planet up in the corner, and a little blue-green planet far away */}
      <svg className="absolute top-[5%] right-[4%] h-40 w-56 opacity-50" viewBox="0 0 220 160" aria-hidden="true">
        <ellipse cx="110" cy="80" rx="100" ry="22" fill="none" stroke="#a78bfa" strokeWidth="7" opacity="0.7" />
        <circle cx="110" cy="80" r="52" fill="#6d28d9" />
        <path d="M62 66 Q110 56 158 66" stroke="#8b5cf6" strokeWidth="9" fill="none" />
        <path d="M60 92 Q110 102 160 92" stroke="#5b21b6" strokeWidth="8" fill="none" />
        <path d="M14 86 Q110 118 206 86" fill="none" stroke="#c4b5fd" strokeWidth="7" opacity="0.8" />
      </svg>
      <svg className="absolute top-[12%] left-[9%] h-14 w-14 opacity-45" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#2563eb" />
        <path d="M8 14 Q14 8 20 12 T26 22 Q20 28 12 24 Z" fill="#22c55e" />
        <path d="M26 8 Q32 12 30 18" stroke="#22c55e" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
      <Band>
        <path d="M0 210 Q300 165 600 185 T1200 195 V300 H0 Z" fill="#2b2b52" />
        <path d="M0 232 Q350 200 700 220 T1200 215 V300 H0 Z" fill="#34345e" />
        {craters.map((c, i) => (
          <g key={i}>
            <ellipse cx={c.x} cy={c.y} rx={c.rx} ry={c.ry} fill="#25254a" />
            <ellipse cx={c.x} cy={c.y - c.ry * 0.35} rx={c.rx * 0.85} ry={c.ry * 0.6} fill="#2b2b52" opacity="0.7" />
          </g>
        ))}
        {/* a little flag from an earlier visit */}
        <path d="M980 212 V160" stroke="#9ca3af" strokeWidth="3" />
        <path d="M980 160 L1012 168 L980 178 Z" fill="#c084fc" opacity="0.7" />
      </Band>
    </>
  )
}

function Farm() {
  return (
    <>
      <div className="absolute top-[6%] right-[8%] h-24 w-24 rounded-full bg-[#fde68a] opacity-60 shadow-[0_0_60px_20px_rgba(253,230,138,0.45)]" />
      {[
        { top: '9%', size: 1, delay: 0 },
        { top: '22%', size: 0.75, delay: -40 },
      ].map((c, i) => (
        <svg
          key={i}
          className="scn-cloud absolute left-0 opacity-70"
          style={{ top: c.top, width: 180 * c.size, height: 70 * c.size, animationDelay: `${c.delay}s` }}
          viewBox="0 0 180 70"
          aria-hidden="true"
        >
          <path d="M30 60 Q4 60 10 42 Q14 26 36 30 Q44 6 76 14 Q96 0 116 18 Q146 12 150 36 Q176 38 170 54 Q166 62 150 60 Z" fill="#fff" />
        </svg>
      ))}
      <Band>
        <path d="M0 200 Q200 140 430 180 T860 170 T1200 165 V300 H0 Z" fill="#d6e6ad" />
        {/* barn and a round tree on the far hill */}
        <g transform="translate(840 112)" opacity="0.8">
          <path d="M0 60 V26 L30 4 L60 26 V60 Z" fill="#e07a6a" />
          <path d="M-4 28 L30 0 L64 28" stroke="#f8f4ec" strokeWidth="5" fill="none" strokeLinejoin="round" />
          <rect x="20" y="36" width="20" height="24" fill="#f8f4ec" />
          <path d="M20 36 L40 60 M40 36 L20 60" stroke="#e07a6a" strokeWidth="3" />
        </g>
        <g opacity="0.8">
          <rect x="246" y="130" width="8" height="30" fill="#a16207" />
          <circle cx="250" cy="122" r="24" fill="#a3c97a" />
        </g>
        <path d="M0 245 Q260 205 560 232 T1200 225 V300 H0 Z" fill="#c3dc94" />
        {/* fence along the front hill */}
        <g stroke="#c8a77a" strokeWidth="5" strokeLinecap="round" opacity="0.85">
          {Array.from({ length: 13 }, (_, i) => (
            <path key={i} d={`M${40 + i * 40} ${250 - i * 1.2} v-30`} />
          ))}
          <path d="M36 236 L524 222 M36 250 L524 236" />
        </g>
      </Band>
    </>
  )
}

const SCENES: Record<ThemeName, () => React.JSX.Element> = { forest: Forest, space: Space, farm: Farm }

export const Scenery = memo(function Scenery() {
  const theme = useTheme()
  const Scene = SCENES[theme.name]
  // Re-render only when the theme changes.
  const scene = useMemo(() => <Scene />, [Scene])
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" data-testid="scenery" data-scene={theme.name}>
      {scene}
    </div>
  )
})
