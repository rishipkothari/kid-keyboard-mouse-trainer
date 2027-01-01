// === GAMES 3 AND 4: CLICK THE FROG (still) and CATCH THE LEAF (moving) ===
// Mouse Tier 2, single click. One friend at a time; clicking inside its circle scores.
// Click the Frog / Planet / Animals: the friend sits still; after a click it hops (or spins), makes its
// sound, and the next one appears somewhere clearly new. Catch the Leaf / UFO / Animals: the friend
// floats along the same gentle arcs as Follow the Firefly; after a click it reacts, then dashes away.
// Clicking empty space does nothing: no misses in either game. Levels shrink the circle (and speed up the mover).
import { useRef, useState, type PointerEvent } from 'react'
import { useAudio } from '../audio/useAudio'
import type { Level } from '../shared/useDifficulty'
import { useTheme } from '../themes/ThemeContext'
import type { ThemeName } from '../themes/themes'
import { FARM_ANIMALS, FarmAnimalArt, type FarmAnimal } from '../themes/sprites/stage6/Farm'
import { ForestFrog, LEAF_COLORS, LeafArt } from '../themes/sprites/stage6/Forest'
import { PLANET_COLORS, PlanetArt, SpaceUfo } from '../themes/sprites/stage6/Space'
import { clampToBounds, dashAway, distance, nextFlight, positionOn, randomPoint, type Bounds, type Flight, type Pt } from './stage2/fireflyPath'
import { useElementSize, useFrameLoop, useLatest } from './stage2/hooks'
import './stage2/stage2.css'
import './stage6/click.css'
import type { GameProps } from './types'

/** Diameter of the clickable circle (px) by level. */
const STILL_SIZE: Record<Level, number> = { 1: 160, 2: 120, 3: 90 }
const MOVING_SIZE: Record<Level, number> = { 1: 150, 2: 120, 3: 95 }
/** Floating speed in the moving game (px per second) by level. */
const MOVING_SPEED: Record<Level, number> = { 1: 60, 2: 70, 3: 80 }
/** How long the friend reacts to a click before moving on (s). */
const REACT_SECONDS = 0.65
const DASH_SECONDS = 0.7

type Kind = 'frog' | 'leaf' | 'planet' | 'ufo' | FarmAnimal

interface KindInfo {
  /** The reaction animation class */
  react: 'hop' | 'frog' | 'spin' | 'wobble' | 'beam'
  sound: 'ribbit' | 'oink' | 'moo' | 'baa' | 'peep' | 'wobble' | 'beam' | 'twirl'
  /** Speech bubble on a click */
  says?: string
  /** Number of color variants to cycle through */
  variants: number
}

const KINDS: Record<Kind, KindInfo> = {
  frog: { react: 'frog', sound: 'ribbit', says: 'Ribbit!', variants: 1 },
  leaf: { react: 'spin', sound: 'twirl', variants: LEAF_COLORS.length },
  planet: { react: 'wobble', sound: 'wobble', variants: PLANET_COLORS.length },
  ufo: { react: 'beam', sound: 'beam', says: 'Beep!', variants: 1 },
  pig: { react: 'hop', sound: 'oink', says: 'Oink!', variants: 1 },
  cow: { react: 'hop', sound: 'moo', says: 'Moo!', variants: 1 },
  sheep: { react: 'hop', sound: 'baa', says: 'Baa!', variants: 1 },
  chick: { react: 'hop', sound: 'peep', says: 'Peep!', variants: 1 },
}

/** What the friends are in each theme, still and moving. */
const KINDS_FOR: Record<ThemeName, { still: Kind[]; moving: Kind[]; name: { still: string; moving: string } }> = {
  forest: { still: ['frog'], moving: ['leaf'], name: { still: 'frog', moving: 'leaf' } },
  space: { still: ['planet'], moving: ['ufo'], name: { still: 'planet', moving: 'UFO' } },
  farm: { still: FARM_ANIMALS, moving: FARM_ANIMALS, name: { still: 'animals', moving: 'animals' } },
}

interface Look {
  kind: Kind
  variant: number
  /** Bumped for every new friend, so its appear animation replays */
  id: number
}

/** A different friend (or color) from the last one, where there is a choice. */
function nextLook(kinds: Kind[], prev: Look | null): Look {
  const choices = kinds.length > 1 && prev ? kinds.filter((k) => k !== prev.kind) : kinds
  const kind = choices[Math.floor(Math.random() * choices.length)]
  const variants = KINDS[kind].variants
  let variant = Math.floor(Math.random() * variants)
  if (prev && prev.kind === kind && variants > 1 && variant === prev.variant) variant = (variant + 1) % variants
  return { kind, variant, id: (prev?.id ?? 0) + 1 }
}

function Art({ look, size }: { look: Look; size: number }) {
  const theme = useTheme()
  switch (look.kind) {
    case 'frog':
      return <ForestFrog theme={theme} size={size} />
    case 'leaf':
      return <LeafArt size={size} variant={look.variant} />
    case 'planet':
      return <PlanetArt size={size} variant={look.variant} />
    case 'ufo':
      return <SpaceUfo theme={theme} size={size} />
    default:
      return <FarmAnimalArt kind={look.kind} size={size} />
  }
}

function boundsFor(width: number, height: number, diameter: number): Bounds {
  const pad = diameter / 2 + 24
  return {
    minX: pad,
    maxX: Math.max(pad, width - pad),
    // Leave room for the hint (and a speech bubble) at the top and the messages at the bottom.
    minY: Math.min(height / 2, pad + 56),
    maxY: Math.max(height / 2, height - pad - 30),
  }
}

const SPARKS = Array.from({ length: 8 }, (_, i) => i * 45)

function ClickGame({ level, onSuccess, paused, moving }: GameProps & { moving: boolean }) {
  const audio = useAudio()
  const theme = useTheme()
  const [boxRef, size] = useElementSize<HTMLDivElement>()
  const targetRef = useRef<HTMLDivElement>(null)
  const hitRef = useRef<HTMLDivElement>(null)
  const setup = KINDS_FOR[theme.name]
  const kinds = moving ? setup.moving : setup.still
  const [look, setLook] = useState<Look>(() => nextLook(kinds, null))
  // The theme changed mid-game: swap in one of its own friends.
  if (!kinds.includes(look.kind)) setLook(nextLook(kinds, look))
  const [reacting, setReacting] = useState(false)
  const [hits, setHits] = useState(0)
  /** Which side the speech bubble pops out on: toward the middle of the play area. */
  const [bubbleLeft, setBubbleLeft] = useState(false)

  const latest = useLatest({ level, size, look, kinds })
  const pos = useRef<Pt | null>(null)
  const flight = useRef<Flight | null>(null)
  const heading = useRef<Pt>({ x: 1, y: 0 })
  const clock = useRef(0)
  /** While reacting: when the reaction ends (clock seconds), else null. */
  const reactUntil = useRef<number | null>(null)
  const lastClick = useRef<Pt | null>(null)

  const diameter = (moving ? MOVING_SIZE : STILL_SIZE)[level]
  const radius = diameter / 2
  const artSize = diameter

  const boundsNow = (): Bounds | null => {
    const { size, level } = latest.current
    if (size.width === 0 || size.height === 0) return null
    return boundsFor(size.width, size.height, (moving ? MOVING_SIZE : STILL_SIZE)[level])
  }

  useFrameLoop((dt) => {
    const bounds = boundsNow()
    if (!bounds) return
    const { level } = latest.current
    clock.current += dt
    if (!pos.current) pos.current = randomPoint(bounds)

    // The reaction is over: on to a new friend, somewhere clearly new.
    if (reactUntil.current !== null && clock.current >= reactUntil.current) {
      reactUntil.current = null
      setReacting(false)
      setLook((prev) => nextLook(latest.current.kinds, prev))
      const dash = dashAway(pos.current, lastClick.current, bounds, DASH_SECONDS)
      if (moving) flight.current = dash
      else pos.current = dash.segment.p3
    }

    if (moving && reactUntil.current === null) {
      if (!flight.current) flight.current = nextFlight(MOVING_SPEED[level], pos.current, { heading: heading.current }, bounds)
      const seg = flight.current.segment
      seg.elapsed += dt
      pos.current = positionOn(seg)
      if (seg.elapsed >= seg.duration) {
        heading.current = flight.current.heading
        flight.current = nextFlight(MOVING_SPEED[level], seg.p3, flight.current, bounds)
      }
    } else if (!moving) {
      // Keep a still friend inside the play area when a level shrinks it or the window resizes.
      pos.current = clampToBounds(pos.current, bounds)
    }

    const { x, y } = pos.current
    if (targetRef.current) targetRef.current.style.transform = `translate(${x}px, ${y}px)`
    if (hitRef.current) {
      hitRef.current.dataset.x = String(Math.round(x))
      hitRef.current.dataset.y = String(Math.round(y))
    }
  }, !paused)

  const click = (e: PointerEvent<HTMLDivElement>) => {
    if (paused || e.button !== 0 || !pos.current || reactUntil.current !== null) return
    const rect = e.currentTarget.getBoundingClientRect()
    const at = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    if (distance(at, pos.current) > radius) return // empty space: nothing happens
    e.preventDefault()
    lastClick.current = at
    reactUntil.current = clock.current + REACT_SECONDS
    setReacting(true)
    setBubbleLeft(pos.current.x > rect.width / 2)
    setHits((n) => n + 1)
    audio[KINDS[look.kind].sound]()
    onSuccess({ x: rect.left + pos.current.x, y: rect.top + pos.current.y })
  }

  const info = KINDS[look.kind]
  const name = moving ? setup.name.moving : setup.name.still
  const reactClass = reacting ? `c6-react c6-react-${info.react}` : ''
  return (
    <div
      ref={boxRef}
      className={`relative h-full w-full touch-none overflow-hidden select-none ${paused ? 'c6-paused' : ''}`}
      onPointerDown={click}
      data-testid={moving ? 'clickmove-game' : 'click-game'}
    >
      <p className="pointer-events-none absolute inset-x-0 top-4 text-center text-xl font-semibold text-(--text) opacity-70">
        {moving ? `Click the ${name} as ${name === 'animals' ? 'they float' : 'it floats'} by!` : `Click the ${name}!`}
      </p>

      {/* Positioned by the frame loop at the friend's center; the box is the clickable circle. */}
      <div
        ref={targetRef}
        className="absolute top-0 left-0"
        style={{ transform: 'translate(-9999px, -9999px)' }}
      >
        <div
          className="absolute cursor-pointer rounded-full"
          style={{ left: -radius, top: -radius, width: diameter, height: diameter }}
          data-testid="click-target"
          data-radius={radius}
          data-kind={look.kind}
          data-reacting={reacting}
          data-hits={hits}
          ref={hitRef}
        >
          <svg className="pointer-events-none absolute inset-0 overflow-visible" width={diameter} height={diameter} aria-hidden="true">
            <circle
              cx={radius}
              cy={radius}
              r={radius - 2}
              fill="none"
              stroke="var(--text)"
              strokeOpacity={0.2}
              strokeWidth={4}
              strokeDasharray="6 10"
            />
          </svg>
          <div className={`pointer-events-none absolute inset-0 ${moving ? `c6-float c6-float-${info.react}` : 'c6-idle'}`}>
            <div key={look.id} className="c6-appear absolute inset-0">
              <div className={`absolute inset-0 ${reactClass}`}>
                <Art look={look} size={artSize} />
              </div>
            </div>
          </div>
          {reacting && info.says && (
            <div className="c6-bubble pointer-events-none absolute rounded-2xl bg-white px-3 py-1 text-xl font-black whitespace-nowrap text-slate-800 shadow-lg" style={{ bottom: diameter * 0.8, left: bubbleLeft ? diameter * 0.05 : diameter * 0.95 }}>
              {info.says}
            </div>
          )}
          {reacting && !info.says &&
            SPARKS.map((angle) => (
              <span
                key={angle}
                className="s2-sparkle pointer-events-none absolute"
                style={{
                  left: radius - 8,
                  top: radius - 8,
                  ['--angle' as string]: `${angle}deg`,
                  ['--dist' as string]: `${-radius * 1.1}px`,
                }}
              >
                <svg width="16" height="16" viewBox="-10 -10 20 20" aria-hidden="true">
                  <path d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z" fill="#fde047" />
                </svg>
              </span>
            ))}
        </div>
      </div>
    </div>
  )
}

export function ClickTheFriend(props: GameProps) {
  return <ClickGame {...props} moving={false} />
}

export function CatchTheFriend(props: GameProps) {
  return <ClickGame {...props} moving />
}
