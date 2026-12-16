// === SPRITES: Stage 2 "balloon" (first drawn for Pop the Balloon, now used by stickers and treats) ===
// Forest: a smiling balloon with a leaf. Space: a ringed planet balloon. Farm: a polka-dot balloon with a bow.
// The SVG is 100 wide by 140 tall (width = size). The round body spans x 12-88 and is centered at y 46.
// The balloon's color comes from the CSS variable --balloon-color (set by the game), else the theme accent.
import { useId, type ReactNode } from 'react'
import type { SpriteProps } from '../../themes'

/** Geometry the game uses to line its click area up with the body. */
export const BALLOON_ART = {
  /** Body width as a share of the sprite width */
  bodyWidth: 0.76,
  /** Sprite height as a multiple of its width */
  aspect: 1.4,
  /** Body center, as a share of the sprite height */
  bodyCenterY: 46 / 140,
} as const

const BODY = 'M50 4 C78 4 88 26 88 46 C88 70 68 86 50 88 C32 86 12 70 12 46 C12 26 22 4 50 4 Z'

function BalloonBase({
  theme,
  size,
  animated,
  children,
  knot,
  behind,
}: SpriteProps & { children?: ReactNode; knot?: ReactNode; behind?: ReactNode }) {
  const shadeId = useId()
  const color = `var(--balloon-color, ${theme.accent})`
  return (
    <svg
      width={size}
      height={size * BALLOON_ART.aspect}
      viewBox="0 0 100 140"
      className={animated ? 'animate-bob' : undefined}
      overflow="visible"
    >
      <defs>
        <radialGradient id={shadeId} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="55%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.22" />
        </radialGradient>
      </defs>
      <path d="M50 94 C42 104 58 112 50 122 C44 130 54 134 50 140" stroke={theme.text} strokeOpacity="0.55" strokeWidth="2" fill="none" />
      {behind}
      <path d="M50 87 L44 96 L56 96 Z" style={{ fill: color }} />
      <path d={BODY} style={{ fill: color }} stroke="#000" strokeOpacity="0.18" strokeWidth="2" />
      {children}
      <path d={BODY} fill={`url(#${shadeId})`} />
      <ellipse cx="32" cy="26" rx="7" ry="12" fill="#fff" opacity="0.55" transform="rotate(25 32 26)" />
      {knot}
    </svg>
  )
}

function BalloonFace({ y = 50 }: { y?: number }) {
  return (
    <g>
      <circle cx="38" cy={y} r="5" fill="#1f2937" />
      <circle cx="62" cy={y} r="5" fill="#1f2937" />
      <circle cx="39.5" cy={y - 1.8} r="1.8" fill="#fff" />
      <circle cx="63.5" cy={y - 1.8} r="1.8" fill="#fff" />
      <path d={`M42 ${y + 10} Q50 ${y + 17} 58 ${y + 10}`} stroke="#1f2937" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="29" cy={y + 9} r="4" fill="#fb7185" opacity="0.5" />
      <circle cx="71" cy={y + 9} r="4" fill="#fb7185" opacity="0.5" />
    </g>
  )
}

export function ForestBalloon(props: SpriteProps) {
  return (
    <BalloonBase
      {...props}
      knot={
        <g>
          <path d="M50 95 C40 92 34 100 36 106 C44 106 50 102 50 95 Z" fill={props.theme.accent} stroke="#14532d" strokeWidth="1.5" />
          <path d="M50 95 L40 104" stroke="#14532d" strokeWidth="1.5" />
        </g>
      }
    >
      <BalloonFace />
    </BalloonBase>
  )
}

export function SpaceBalloon(props: SpriteProps) {
  return (
    <BalloonBase
      {...props}
      behind={<path d="M4 54 Q50 30 96 54" stroke="#fde68a" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.85" />}
      knot={<path d="M4 54 Q50 82 96 54" stroke="#fde68a" strokeWidth="6" fill="none" strokeLinecap="round" />}
    >
      <circle cx="66" cy="24" r="6" fill="#000" opacity="0.13" />
      <circle cx="28" cy="70" r="5" fill="#000" opacity="0.13" />
      <circle cx="72" cy="72" r="3.5" fill="#000" opacity="0.13" />
      <BalloonFace y={36} />
    </BalloonBase>
  )
}

export function FarmBalloon(props: SpriteProps) {
  return (
    <BalloonBase
      {...props}
      knot={
        <g>
          <path d="M50 95 L38 89 L38 101 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M50 95 L62 89 L62 101 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="50" cy="95" r="3.5" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.5" />
        </g>
      }
    >
      <circle cx="24" cy="40" r="4.5" fill="#fff" opacity="0.8" />
      <circle cx="74" cy="30" r="4.5" fill="#fff" opacity="0.8" />
      <circle cx="78" cy="58" r="4" fill="#fff" opacity="0.8" />
      <circle cx="30" cy="72" r="4" fill="#fff" opacity="0.8" />
      <circle cx="54" cy="78" r="3.5" fill="#fff" opacity="0.8" />
      <circle cx="50" cy="16" r="4" fill="#fff" opacity="0.8" />
      <BalloonFace />
    </BalloonBase>
  )
}
