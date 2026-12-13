// === STAGE 4: pictures for Spell the Word ===
// One friendly SVG per word, the same in every theme. Drawn on a 200 x 200 canvas.
import type { ComponentType, ReactNode } from 'react'

interface PicProps {
  /** Pixels, or any CSS length such as '100%'. */
  size: number | string
}

/** Shared cute eyes: dark dots with a sparkle. */
function Eyes({ x1, x2, y, r = 7 }: { x1: number; x2: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x1} cy={y} r={r} fill="#1f2937" />
      <circle cx={x2} cy={y} r={r} fill="#1f2937" />
      <circle cx={x1 + r * 0.35} cy={y - r * 0.4} r={r * 0.36} fill="#fff" />
      <circle cx={x2 + r * 0.35} cy={y - r * 0.4} r={r * 0.36} fill="#fff" />
    </g>
  )
}

function Cheeks({ x1, x2, y, r = 7 }: { x1: number; x2: number; y: number; r?: number }) {
  return (
    <g fill="#fb7185" opacity="0.45">
      <circle cx={x1} cy={y} r={r} />
      <circle cx={x2} cy={y} r={r} />
    </g>
  )
}

function Svg({ size, children }: PicProps & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      {children}
    </svg>
  )
}

function Cat({ size }: PicProps) {
  return (
    <Svg size={size}>
      <path d="M150 160 Q190 150 178 110 Q172 96 162 104 Q172 120 160 140 Z" fill="#fb923c" />
      <ellipse cx="100" cy="150" rx="52" ry="38" fill="#fb923c" />
      <ellipse cx="100" cy="158" rx="26" ry="24" fill="#fed7aa" />
      <path d="M52 52 L58 104 L92 76 Z" fill="#fb923c" />
      <path d="M148 52 L142 104 L108 76 Z" fill="#fb923c" />
      <path d="M60 64 L64 96 L84 80 Z" fill="#fda4af" />
      <path d="M140 64 L136 96 L116 80 Z" fill="#fda4af" />
      <circle cx="100" cy="100" r="46" fill="#fb923c" />
      <path d="M86 58 L90 72 M100 56 L100 72 M114 58 L110 72" stroke="#ea580c" strokeWidth="5" strokeLinecap="round" />
      <Eyes x1={82} x2={118} y={96} r={8} />
      <path d="M94 112 L106 112 L100 119 Z" fill="#f472b6" />
      <path d="M88 124 Q94 130 100 122 Q106 130 112 124" stroke="#7c2d12" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M60 110 L78 114 M60 122 L78 120 M140 110 L122 114 M140 122 L122 120" stroke="#7c2d12" strokeWidth="2.5" strokeLinecap="round" />
      <Cheeks x1={70} x2={130} y={116} />
    </Svg>
  )
}

function Dog({ size }: PicProps) {
  return (
    <Svg size={size}>
      <ellipse cx="100" cy="160" rx="50" ry="30" fill="#c08457" />
      <circle cx="100" cy="98" r="54" fill="#d4a373" />
      <path d="M50 64 Q24 70 30 128 Q34 146 52 132 Q62 100 60 70 Z" fill="#7c4a2a" />
      <path d="M150 64 Q176 70 170 128 Q166 146 148 132 Q138 100 140 70 Z" fill="#7c4a2a" />
      <ellipse cx="122" cy="82" rx="18" ry="16" fill="#f5e1c8" />
      <ellipse cx="100" cy="124" rx="32" ry="24" fill="#f5e1c8" />
      <Eyes x1={80} x2={120} y={88} r={8} />
      <ellipse cx="100" cy="112" rx="12" ry="9" fill="#3f2a1d" />
      <ellipse cx="96" cy="109" rx="4" ry="2.5" fill="#fff" opacity="0.6" />
      <path d="M86 128 Q100 140 114 128" stroke="#3f2a1d" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M96 134 Q100 152 108 136 Z" fill="#fb7185" />
      <rect x="60" y="148" width="80" height="12" rx="6" fill="#ef4444" />
      <circle cx="100" cy="166" r="8" fill="#facc15" />
      <Cheeks x1={68} x2={132} y={118} />
    </Svg>
  )
}

function Sun({ size }: PicProps) {
  return (
    <Svg size={size}>
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d="M100 8 L110 36 L90 36 Z"
          fill={i % 2 ? '#fb923c' : '#facc15'}
          transform={`rotate(${i * 30} 100 100)`}
          strokeLinejoin="round"
        />
      ))}
      <circle cx="100" cy="100" r="58" fill="#fde047" stroke="#f59e0b" strokeWidth="5" />
      <Eyes x1={80} x2={120} y={92} r={8} />
      <path d="M76 114 Q100 138 124 114" stroke="#92400e" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Cheeks x1={66} x2={134} y={112} r={9} />
    </Svg>
  )
}

function Hat({ size }: PicProps) {
  return (
    <Svg size={size}>
      <ellipse cx="100" cy="150" rx="84" ry="22" fill="#1d4ed8" />
      <path d="M52 148 L60 52 Q100 36 140 52 L148 148 Q100 164 52 148 Z" fill="#2563eb" />
      <path d="M56 116 Q100 130 144 116 L146 138 Q100 152 54 138 Z" fill="#facc15" />
      <ellipse cx="100" cy="52" rx="40" ry="10" fill="#3b82f6" />
      <circle cx="132" cy="122" r="9" fill="#ef4444" />
      <circle cx="132" cy="122" r="3.5" fill="#fde68a" />
      <path d="M68 66 Q70 90 66 108" stroke="#93c5fd" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.7" />
    </Svg>
  )
}

function Cup({ size }: PicProps) {
  return (
    <Svg size={size}>
      <path d="M78 46 Q70 32 80 22 M100 42 Q92 28 102 16 M122 46 Q114 32 124 22" stroke="#94a3b8" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M140 84 Q178 84 174 116 Q170 146 132 142" stroke="#ef4444" strokeWidth="14" fill="none" strokeLinecap="round" />
      <path d="M44 64 L156 64 L146 160 Q142 176 124 176 L76 176 Q58 176 54 160 Z" fill="#ef4444" />
      <ellipse cx="100" cy="64" rx="56" ry="12" fill="#b91c1c" />
      <ellipse cx="100" cy="66" rx="48" ry="8" fill="#92400e" />
      <Eyes x1={82} x2={118} y={110} r={7} />
      <path d="M86 130 Q100 142 114 130" stroke="#7f1d1d" strokeWidth="4" fill="none" strokeLinecap="round" />
      <Cheeks x1={70} x2={130} y={126} />
    </Svg>
  )
}

function Frog({ size }: PicProps) {
  return (
    <Svg size={size}>
      <ellipse cx="100" cy="150" rx="70" ry="36" fill="#22c55e" />
      <ellipse cx="100" cy="158" rx="40" ry="22" fill="#bbf7d0" />
      <ellipse cx="44" cy="176" rx="24" ry="10" fill="#16a34a" />
      <ellipse cx="156" cy="176" rx="24" ry="10" fill="#16a34a" />
      <ellipse cx="100" cy="108" rx="66" ry="46" fill="#4ade80" />
      <circle cx="66" cy="66" r="26" fill="#4ade80" />
      <circle cx="134" cy="66" r="26" fill="#4ade80" />
      <circle cx="66" cy="66" r="17" fill="#fff" />
      <circle cx="134" cy="66" r="17" fill="#fff" />
      <circle cx="68" cy="68" r="10" fill="#1f2937" />
      <circle cx="136" cy="68" r="10" fill="#1f2937" />
      <circle cx="72" cy="63" r="4" fill="#fff" />
      <circle cx="140" cy="63" r="4" fill="#fff" />
      <path d="M62 116 Q100 146 138 116" stroke="#14532d" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Cheeks x1={52} x2={148} y={112} r={9} />
    </Svg>
  )
}

function Bird({ size }: PicProps) {
  return (
    <Svg size={size}>
      <path d="M40 116 L10 100 L18 130 Z" fill="#2563eb" />
      <circle cx="100" cy="108" r="64" fill="#60a5fa" />
      <ellipse cx="108" cy="132" rx="42" ry="34" fill="#dbeafe" />
      <path d="M58 108 Q78 150 118 128 Q90 120 74 94 Z" fill="#3b82f6" />
      <path d="M96 48 Q100 28 112 34 Q104 40 108 50 Z" fill="#2563eb" />
      <Eyes x1={100} x2={136} y={88} r={8} />
      <path d="M150 100 L176 108 L150 118 Z" fill="#f59e0b" strokeLinejoin="round" />
      <path d="M88 170 L84 190 M100 172 L100 192 M120 170 L124 190" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
      <Cheeks x1={92} x2={146} y={108} r={6} />
    </Svg>
  )
}

function Cake({ size }: PicProps) {
  return (
    <Svg size={size}>
      {[70, 100, 130].map((x, i) => (
        <g key={x}>
          <rect x={x - 5} y="40" width="10" height="34" rx="4" fill={['#60a5fa', '#f472b6', '#4ade80'][i]} />
          <path d={`M${x} 20 Q${x + 9} 32 ${x} 40 Q${x - 9} 32 ${x} 20 Z`} fill="#fb923c" />
          <path d={`M${x} 28 Q${x + 4} 34 ${x} 38 Q${x - 4} 34 ${x} 28 Z`} fill="#fde047" />
        </g>
      ))}
      <ellipse cx="100" cy="176" rx="84" ry="10" fill="#e2e8f0" />
      <path d="M28 104 L172 104 L172 166 Q100 182 28 166 Z" fill="#f9a8d4" />
      <ellipse cx="100" cy="104" rx="72" ry="20" fill="#fce7f3" />
      <path d="M28 104 Q40 128 52 110 Q64 132 76 112 Q88 134 100 112 Q112 134 124 112 Q136 132 148 110 Q160 128 172 104" fill="#fff" />
      {[50, 80, 120, 150].map((x, i) => (
        <circle key={x} cx={x} cy={148 - (i % 2) * 8} r="5" fill={['#ef4444', '#facc15', '#60a5fa', '#4ade80'][i]} />
      ))}
      <circle cx="100" cy="92" r="9" fill="#ef4444" />
    </Svg>
  )
}

function StarPic({ size }: PicProps) {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 86 : 40
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push(`${(100 + r * Math.cos(a)).toFixed(1)},${(108 + r * Math.sin(a)).toFixed(1)}`)
  }
  return (
    <Svg size={size}>
      <path d={`M${pts.join(' L')} Z`} fill="#facc15" stroke="#f59e0b" strokeWidth="8" strokeLinejoin="round" />
      <Eyes x1={84} x2={116} y={104} r={7} />
      <path d="M88 122 Q100 134 112 122" stroke="#92400e" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <Cheeks x1={72} x2={128} y={120} r={6} />
    </Svg>
  )
}

function Fish({ size }: PicProps) {
  return (
    <Svg size={size}>
      <circle cx="170" cy="50" r="8" fill="none" stroke="#38bdf8" strokeWidth="4" />
      <circle cx="184" cy="26" r="5" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
      <path d="M40 100 L8 64 Q20 100 8 136 Z" fill="#f97316" strokeLinejoin="round" />
      <path d="M90 58 Q110 30 130 60 Z" fill="#f97316" />
      <ellipse cx="104" cy="104" rx="70" ry="50" fill="#fb923c" />
      <path d="M80 62 Q96 104 80 146" stroke="#fdba74" strokeWidth="10" fill="none" />
      <path d="M108 56 Q124 104 108 152" stroke="#fdba74" strokeWidth="10" fill="none" />
      <path d="M108 120 Q120 140 96 138 Z" fill="#f97316" />
      <circle cx="146" cy="92" r="12" fill="#fff" />
      <circle cx="148" cy="93" r="7" fill="#1f2937" />
      <circle cx="151" cy="90" r="2.6" fill="#fff" />
      <path d="M156 118 Q166 124 172 116" stroke="#7c2d12" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="138" cy="116" r="6" fill="#fb7185" opacity="0.5" />
    </Svg>
  )
}

function Cloud({ size }: PicProps) {
  return (
    <Svg size={size}>
      <circle cx="100" cy="100" r="92" fill="#bae6fd" />
      <path
        d="M48 140 Q20 140 22 116 Q24 92 50 94 Q52 62 84 62 Q104 40 130 58 Q160 54 162 86 Q186 90 182 116 Q178 140 152 140 Z"
        fill="#fff"
        stroke="#7dd3fc"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <Eyes x1={84} x2={120} y={100} r={7} />
      <path d="M90 116 Q102 126 114 116" stroke="#0369a1" strokeWidth="4" fill="none" strokeLinecap="round" />
      <Cheeks x1={72} x2={132} y={112} r={6} />
      <path d="M62 156 L56 172 M100 156 L94 176 M138 156 L132 172" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
    </Svg>
  )
}

function Plant({ size }: PicProps) {
  return (
    <Svg size={size}>
      <path d="M100 120 L100 52" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" />
      <path d="M100 96 Q60 96 46 62 Q86 58 100 96 Z" fill="#4ade80" stroke="#16a34a" strokeWidth="3" />
      <path d="M100 82 Q140 82 156 46 Q114 44 100 82 Z" fill="#4ade80" stroke="#16a34a" strokeWidth="3" />
      <path d="M100 56 Q84 34 100 14 Q116 34 100 56 Z" fill="#86efac" stroke="#16a34a" strokeWidth="3" />
      <path d="M48 118 L152 118 L140 182 Q100 192 60 182 Z" fill="#ea580c" />
      <rect x="40" y="108" width="120" height="22" rx="8" fill="#f97316" />
      <Eyes x1={84} x2={116} y={150} r={6.5} />
      <path d="M90 164 Q100 172 110 164" stroke="#7c2d12" strokeWidth="4" fill="none" strokeLinecap="round" />
      <Cheeks x1={72} x2={128} y={160} r={5.5} />
    </Svg>
  )
}

function Brush({ size }: PicProps) {
  return (
    <Svg size={size}>
      <path d="M24 176 Q60 150 96 166 Q130 182 170 156" stroke="#a855f7" strokeWidth="16" fill="none" strokeLinecap="round" />
      <g transform="rotate(40 100 90)">
        <rect x="88" y="10" width="24" height="96" rx="12" fill="#f59e0b" />
        <rect x="94" y="18" width="6" height="70" rx="3" fill="#fcd34d" />
        <rect x="84" y="100" width="32" height="26" rx="4" fill="#cbd5e1" />
        <rect x="84" y="108" width="32" height="5" fill="#94a3b8" />
        <path d="M84 124 L116 124 Q118 156 100 170 Q82 156 84 124 Z" fill="#a855f7" />
        <path d="M92 130 Q92 152 100 162" stroke="#d8b4fe" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    </Svg>
  )
}

function Apple({ size }: PicProps) {
  return (
    <Svg size={size}>
      <path d="M100 56 Q98 34 108 18" stroke="#78350f" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M104 40 Q130 14 156 30 Q132 56 104 40 Z" fill="#4ade80" stroke="#16a34a" strokeWidth="3" />
      <path
        d="M100 62 Q72 40 46 62 Q22 86 32 128 Q44 178 78 182 Q92 184 100 176 Q108 184 122 182 Q156 178 168 128 Q178 86 154 62 Q128 40 100 62 Z"
        fill="#ef4444"
      />
      <path d="M58 82 Q48 98 52 118" stroke="#fca5a5" strokeWidth="9" fill="none" strokeLinecap="round" />
      <Eyes x1={82} x2={118} y={116} r={7.5} />
      <path d="M88 136 Q100 148 112 136" stroke="#7f1d1d" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <Cheeks x1={68} x2={132} y={132} r={7} />
    </Svg>
  )
}

export const WORD_PICTURES: Record<string, ComponentType<PicProps>> = {
  cat: Cat,
  dog: Dog,
  sun: Sun,
  hat: Hat,
  cup: Cup,
  frog: Frog,
  bird: Bird,
  cake: Cake,
  star: StarPic,
  fish: Fish,
  cloud: Cloud,
  plant: Plant,
  brush: Brush,
  apple: Apple,
}

export function WordPicture({ word, size }: { word: string; size: number | string }) {
  const Pic = WORD_PICTURES[word]
  return Pic ? <Pic size={size} /> : null
}
