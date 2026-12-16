// === SPRITES: Stage 9 doors (Number Code) ===
// A forest treehouse door, a space rocket hatch and a farm barn door, each with a little keypad.
// Each scene is drawn on a 300 x 380 board in three parts so the game can swing the door open:
// the back (tree, rocket, barn) with a lit doorway, the door panel on its own board, and where it sits.
import { useId, type ComponentType } from 'react'
import type { SpriteProps, Theme, ThemeName } from '../../themes'

export const SCENE_W = 300
export const SCENE_H = 380

export interface DoorScene {
  /** Where the doorway sits on the 300 x 380 board */
  doorway: { x: number; y: number; w: number; h: number }
  Back: ComponentType<{ theme: Theme }>
  /** The door itself, drawn on a doorway.w x doorway.h board */
  Panel: ComponentType<{ theme: Theme }>
}

/** A tiny 3 x 3 keypad with a lit screen. */
function Keypad({ x, y, color, glow }: { x: number; y: number; color: string; glow: string }) {
  return (
    <g>
      <rect x={x} y={y} width="30" height="42" rx="5" fill={color} stroke="#1f2937" strokeWidth="2" />
      <rect x={x + 4} y={y + 4} width="22" height="8" rx="2" fill={glow} />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={x + 7 + c * 8} cy={y + 19 + r * 8} r="2.6" fill="#f8fafc" />),
      )}
    </g>
  )
}

/** The lit room behind a doorway, so the friend inside shows up well. */
function Glow({ id, inner, outer }: { id: string; inner: string; outer: string }) {
  return (
    <radialGradient id={id} cx="50%" cy="60%" r="70%">
      <stop offset="0%" stopColor={inner} />
      <stop offset="100%" stopColor={outer} />
    </radialGradient>
  )
}

// --- Forest: a door in a big tree trunk ---

const FOREST_DOOR = { x: 100, y: 186, w: 100, h: 160 }

function ForestBack({ theme }: { theme: Theme }) {
  const barkId = useId()
  const roomId = useId()
  const { x, y, w, h } = FOREST_DOOR
  return (
    <g>
      <defs>
        <linearGradient id={barkId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5b3413" />
          <stop offset="45%" stopColor="#8b5a2b" />
          <stop offset="100%" stopColor="#4a2a0c" />
        </linearGradient>
        <Glow id={roomId} inner="#fde68a" outer="#b45309" />
      </defs>
      {/* trunk with roots */}
      <path d="M70 120 L64 330 Q40 372 14 378 L286 378 Q260 372 236 330 L230 120 Z" fill={`url(#${barkId})`} />
      <path d="M90 150 Q86 200 92 250 M212 160 Q218 220 210 290 M120 130 Q116 160 122 176" stroke="#3b200a" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
      {/* leafy crown */}
      <g fill={theme.accent} stroke="#2f5e1e" strokeWidth="3">
        <circle cx="70" cy="92" r="52" />
        <circle cx="230" cy="92" r="52" />
        <circle cx="150" cy="64" r="62" />
        <circle cx="110" cy="122" r="40" />
        <circle cx="190" cy="122" r="40" />
      </g>
      <circle cx="120" cy="50" r="14" fill="#fff" opacity="0.2" />
      <circle cx="92" cy="96" r="6" fill="#ef4444" />
      <circle cx="214" cy="74" r="6" fill="#ef4444" />
      {/* doorway, lit inside */}
      <path d={`M${x} ${y + h} L${x} ${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L${x + w} ${y + h} Z`} fill={`url(#${roomId})`} stroke="#3b200a" strokeWidth="6" />
      {/* doorstep */}
      <rect x={x - 12} y={y + h - 2} width={w + 24} height="12" rx="4" fill="#a16207" stroke="#713f12" strokeWidth="2" />
      <Keypad x={212} y={250} color="#374151" glow={theme.accent} />
    </g>
  )
}

function ForestPanel() {
  const { w, h } = FOREST_DOOR
  return (
    <g>
      <path d={`M0 ${h} L0 ${w / 2} A${w / 2} ${w / 2} 0 0 1 ${w} ${w / 2} L${w} ${h} Z`} fill="#c2410c" stroke="#7c2d12" strokeWidth="4" />
      <path d={`M25 ${h} V14 M50 ${h} V2 M75 ${h} V14`} stroke="#9a3412" strokeWidth="3" />
      <circle cx="50" cy="52" r="16" fill="#fde68a" stroke="#7c2d12" strokeWidth="4" />
      <path d="M50 36 V68 M34 52 H66" stroke="#7c2d12" strokeWidth="3" />
      <rect x="4" y="84" width="22" height="7" rx="3" fill="#374151" />
      <rect x="4" y="128" width="22" height="7" rx="3" fill="#374151" />
      <circle cx="84" cy="106" r="6" fill="#facc15" stroke="#713f12" strokeWidth="2" />
    </g>
  )
}

// --- Space: a round hatch in a rocket ---

const SPACE_DOOR = { x: 92, y: 150, w: 116, h: 116 }

function SpaceBack({ theme }: { theme: Theme }) {
  const bodyId = useId()
  const roomId = useId()
  const { x, y, w } = SPACE_DOOR
  return (
    <g>
      <defs>
        <linearGradient id={bodyId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="40%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <Glow id={roomId} inner="#e9d5ff" outer="#6d28d9" />
      </defs>
      {/* fins */}
      <path d="M72 250 L18 340 L22 360 L80 330 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
      <path d="M228 250 L282 340 L278 360 L220 330 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
      {/* nozzle and a little flame */}
      <path d="M110 340 L100 372 L200 372 L190 340 Z" fill="#475569" stroke="#1e293b" strokeWidth="3" />
      {/* body and nose */}
      <path d="M150 6 Q236 70 230 130 L230 330 Q230 344 216 344 L84 344 Q70 344 70 330 L70 130 Q64 70 150 6 Z" fill={`url(#${bodyId})`} stroke="#475569" strokeWidth="4" />
      <path d="M150 6 Q206 46 222 96 L78 96 Q94 46 150 6 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
      <rect x="70" y="312" width="160" height="14" fill={theme.accent} />
      {/* hatch opening, lit inside */}
      <circle cx={x + w / 2} cy={y + w / 2} r={w / 2 + 7} fill="#64748b" stroke="#334155" strokeWidth="3" />
      <circle cx={x + w / 2} cy={y + w / 2} r={w / 2} fill={`url(#${roomId})`} />
      <Keypad x={196} y={264} color="#1e293b" glow="#4ade80" />
    </g>
  )
}

function SpacePanel({ theme }: { theme: Theme }) {
  const { w } = SPACE_DOOR
  const c = w / 2
  return (
    <g>
      <circle cx={c} cy={c} r={c - 2} fill="#e2e8f0" stroke="#475569" strokeWidth="4" />
      <circle cx={c} cy={c} r={c - 14} fill="none" stroke="#94a3b8" strokeWidth="3" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return <circle key={i} cx={c + Math.cos(a) * (c - 8)} cy={c + Math.sin(a) * (c - 8)} r="3" fill="#64748b" />
      })}
      {/* porthole */}
      <circle cx={c} cy={c} r="22" fill="#1e1b4b" stroke="#475569" strokeWidth="5" />
      <circle cx={c - 7} cy={c - 7} r="6" fill="#fff" opacity="0.5" />
      <rect x={w - 20} y={c - 14} width="10" height="28" rx="4" fill={theme.accent} stroke="#475569" strokeWidth="2" />
    </g>
  )
}

// --- Farm: a red barn ---

const FARM_DOOR = { x: 95, y: 200, w: 110, h: 170 }

function FarmBack({ theme }: { theme: Theme }) {
  const roomId = useId()
  const { x, y, w, h } = FARM_DOOR
  return (
    <g>
      <defs>
        <Glow id={roomId} inner="#fef3c7" outer="#d97706" />
      </defs>
      {/* walls */}
      <rect x="30" y="140" width="240" height="236" fill="#dc2626" stroke="#7f1d1d" strokeWidth="4" />
      {[60, 90, 120, 150, 180, 210, 240].map((bx) => (
        <path key={bx} d={`M${bx} 150 V376`} stroke="#b91c1c" strokeWidth="3" />
      ))}
      {/* roof */}
      <path d="M14 150 L58 74 L150 30 L242 74 L286 150 Z" fill="#7f1d1d" stroke="#450a0a" strokeWidth="4" strokeLinejoin="round" />
      <path d="M30 140 L66 82 L150 42 L234 82 L270 140" stroke="#fff" strokeWidth="6" fill="none" strokeLinejoin="round" />
      {/* hay loft */}
      <rect x="124" y="82" width="52" height="44" fill="#78350f" stroke="#fff" strokeWidth="5" />
      <path d="M128 126 Q138 104 146 126 Q154 100 162 126 Q168 108 174 126 Z" fill="#facc15" />
      {/* doorway, lit inside, with white trim */}
      <rect x={x} y={y} width={w} height={h} fill={`url(#${roomId})`} />
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 6} fill="none" stroke="#fff" strokeWidth="8" />
      <path d={`M${x + 10} ${y + h - 6} Q${x + 30} ${y + h - 22} ${x + 46} ${y + h - 6} Z`} fill="#facc15" opacity="0.8" />
      <Keypad x={222} y={262} color="#374151" glow={theme.accent} />
    </g>
  )
}

function FarmPanel() {
  const { w, h } = FARM_DOOR
  return (
    <g>
      <rect x="0" y="0" width={w} height={h} fill="#ef4444" stroke="#7f1d1d" strokeWidth="4" />
      <rect x="8" y="8" width={w - 16} height={h - 16} fill="none" stroke="#fff" strokeWidth="7" />
      <path d={`M12 12 L${w - 12} ${h - 12} M${w - 12} 12 L12 ${h - 12}`} stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      {/* padlock */}
      <path d={`M${w - 26} ${h / 2 - 6} V${h / 2 - 14} A8 8 0 0 1 ${w - 10} ${h / 2 - 14} V${h / 2 - 6}`} stroke="#374151" strokeWidth="4" fill="none" />
      <rect x={w - 31} y={h / 2 - 6} width="26" height="22" rx="4" fill="#facc15" stroke="#713f12" strokeWidth="2" />
      <circle cx={w - 18} cy={h / 2 + 4} r="3" fill="#713f12" />
    </g>
  )
}

export const DOOR_SCENES: Record<ThemeName, DoorScene> = {
  forest: { doorway: FOREST_DOOR, Back: ForestBack, Panel: ForestPanel },
  space: { doorway: SPACE_DOOR, Back: SpaceBack, Panel: SpacePanel },
  farm: { doorway: FARM_DOOR, Back: FarmBack, Panel: FarmPanel },
}

/** The whole closed scene as one picture: the Number Code counter icon. */
function ClosedDoor({ theme, size, animated, name }: SpriteProps & { name: ThemeName }) {
  const { doorway, Back, Panel } = DOOR_SCENES[name]
  return (
    <svg width={size} height={size} viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} className={animated ? 'animate-bob' : undefined}>
      <Back theme={theme} />
      <svg x={doorway.x} y={doorway.y} width={doorway.w} height={doorway.h} viewBox={`0 0 ${doorway.w} ${doorway.h}`} overflow="visible">
        <Panel theme={theme} />
      </svg>
    </svg>
  )
}

export const TreehouseDoor = (p: SpriteProps) => <ClosedDoor {...p} name="forest" />
export const RocketHatch = (p: SpriteProps) => <ClosedDoor {...p} name="space" />
export const BarnDoor = (p: SpriteProps) => <ClosedDoor {...p} name="farm" />
