// === GAME 4: FEED THE MONSTER (click + drag): Feed the Bear / Alien / Pig ===
// Grab a food on the left, drag it to the animal's mouth on the right, let go to feed.
// Dropped anywhere else, the food glides home (no penalty). Level 3 adds a trash can:
// food dropped there is a miss and glides home too.
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { useAudio } from '../audio/useAudio'
import { FOOD_KINDS, FoodSprite, TrashSprite } from '../themes/sprites/stage3/food'
import { MONSTER_MOUTH, MONSTER_NAME, MonsterForeground, MonsterSprite, type MonsterMood } from '../themes/sprites/stage3/monster'
import { useTheme } from '../themes/ThemeContext'
import type { ThemeName } from '../themes/themes'
import { useElementSize, useTimeouts } from './stage3/useElementSize'
import type { GameProps } from './types'
import './stage3/stage3.css'

const FOOD_COUNT = { 1: 1, 2: 2, 3: 3 } as const
/**
 * Drop zone per level, as a fraction of the monster's size: level 1 is the whole monster
 * (anywhere on it feeds it), then a big circle on the mouth, then just the mouth.
 */
const DROP_ZONE = {
  1: { radius: 0.47, on: 'body' },
  2: { radius: 0.27, on: 'mouth' },
  3: { radius: 0.16, on: 'mouth' },
} as const
/** Where the middle of the monster's body sits in its art (fractions of its size). */
const BODY_CENTER = { x: 0.5, y: 0.53 } as const
/** Extra forgiveness beyond the drawn zone for small hands (px added to the radius). */
const DROP_SLACK = 16
const FOOD_SIZE = { 1: 130, 2: 112, 3: 96 } as const
const EAT_MS = 450
const CHOMP_MS = 650

interface Food {
  id: number
  slot: number
  kind: number
  /** eaten: flying into the mouth */
  phase: 'ready' | 'eaten'
}

interface Drag {
  id: number
  pointerId: number
  /** Pointer offset from the food's center */
  dx: number
  dy: number
  /** Food center, in game-area px */
  x: number
  y: number
}

interface Point {
  x: number
  y: number
}

let nextId = 1

/** Each animal's own happy munch, on top of the shell's success chime. */
const MUNCH: Record<ThemeName, 'bearMunch' | 'alienMunch' | 'pigOink'> = { forest: 'bearMunch', space: 'alienMunch', farm: 'pigOink' }

function newFood(slot: number, avoid?: number): Food {
  let kind = Math.floor(Math.random() * FOOD_KINDS)
  if (kind === avoid) kind = (kind + 1) % FOOD_KINDS
  return { id: nextId++, slot, kind, phase: 'ready' }
}

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function FeedTheMonster({ level, onSuccess, onMiss, paused }: GameProps) {
  const audio = useAudio()
  const theme = useTheme()
  const name = MONSTER_NAME[theme.name]
  const mouthRef = useRef<HTMLDivElement>(null)
  const later = useTimeouts()
  const areaRef = useRef<HTMLDivElement>(null)
  const { w, h } = useElementSize(areaRef)

  const [foods, setFoods] = useState<Food[]>(() => Array.from({ length: FOOD_COUNT[level] }, (_, i) => newFood(i, i)))
  const [drag, setDrag] = useState<Drag | null>(null)
  const dragRef = useRef<Drag | null>(null)
  const [chomping, setChomping] = useState(0)
  /** Feeds so far: restarts the happy hop on every feed, even mid-hop */
  const [fed, setFed] = useState(0)
  const nearRef = useRef(false)
  const [near, setNear] = useState(false)

  // --- layout (px within the game area) ---
  const count = FOOD_COUNT[level]
  const monsterSize = Math.max(180, Math.min(h * 0.72, w * 0.4, 440))
  const monsterCx = w - monsterSize / 2 - Math.max(24, w * 0.06)
  const monsterTop = h / 2 - monsterSize / 2 + h * 0.03
  const mouth: Point = { x: monsterCx - monsterSize / 2 + monsterSize * MONSTER_MOUTH.x, y: monsterTop + monsterSize * MONSTER_MOUTH.y }
  const drop = DROP_ZONE[level]
  const zoneCenter: Point =
    drop.on === 'body'
      ? { x: monsterCx - monsterSize / 2 + monsterSize * BODY_CENTER.x, y: monsterTop + monsterSize * BODY_CENTER.y }
      : mouth
  const zone = drop.radius * monsterSize * 2
  const hitRadius = zone / 2 + DROP_SLACK
  const foodSize = Math.min(FOOD_SIZE[level], (h / (count + 1)) * 0.85)
  const slotPos = (slot: number): Point => ({ x: Math.max(foodSize * 0.75, w * 0.14), y: (h * (slot + 1)) / (count + 1) })
  const trashSize = Math.min(130, h * 0.22)
  const trash: Point | null = level === 3 ? { x: Math.min(w * 0.42, monsterCx - monsterSize / 2 - trashSize * 0.7), y: h * 0.72 } : null

  const overTrash = (p: Point) =>
    trash !== null && Math.abs(p.x - trash.x) < trashSize * 0.5 && Math.abs(p.y - trash.y) < trashSize * 0.55

  // More food appears when the level goes up mid-round.
  useEffect(() => {
    setFoods((list) => {
      if (list.length >= count) return list
      const added = Array.from({ length: count - list.length }, (_, i) => newFood(list.length + i, list.length + i))
      return [...list, ...added]
    })
  }, [count])

  const setNearMouth = useCallback(
    (value: boolean) => {
      if (nearRef.current === value) return
      nearRef.current = value
      setNear(value)
      if (value) audio.hover()
    },
    [audio],
  )

  const endDrag = useCallback(() => {
    dragRef.current = null
    setDrag(null)
    setNearMouth(false)
  }, [setNearMouth])

  // The round-complete overlay drops whatever is held.
  useEffect(() => {
    if (paused && dragRef.current) endDrag()
  }, [paused, endDrag])

  const localPoint = (e: ReactPointerEvent): Point => {
    const rect = areaRef.current?.getBoundingClientRect()
    return { x: e.clientX - (rect?.left ?? 0), y: e.clientY - (rect?.top ?? 0) }
  }

  const onPointerDown = (food: Food, e: ReactPointerEvent<HTMLDivElement>) => {
    if (paused || dragRef.current || food.phase === 'eaten' || e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = localPoint(e)
    const home = slotPos(food.slot)
    const d: Drag = { id: food.id, pointerId: e.pointerId, dx: p.x - home.x, dy: p.y - home.y, x: home.x, y: home.y }
    dragRef.current = d
    setDrag(d)
    audio.hover()
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d || d.pointerId !== e.pointerId) return
    const p = localPoint(e)
    const next = { ...d, x: p.x - d.dx, y: p.y - d.dy }
    dragRef.current = next
    setDrag(next)
    setNearMouth(distance(next, zoneCenter) <= hitRadius * (drop.on === 'body' ? 1.15 : 1.6))
  }

  const onPointerUp = (food: Food, e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d || d.pointerId !== e.pointerId || d.id !== food.id) return
    const p = localPoint(e)
    const center = { x: p.x - d.dx, y: p.y - d.dy }
    endDrag()
    if (paused) return

    if (distance(center, zoneCenter) <= hitRadius) {
      // Fed! The food flies into the mouth, the monster chomps, a new food appears.
      setFoods((list) => list.map((f) => (f.id === food.id ? { ...f, phase: 'eaten' } : f)))
      setChomping((c) => c + 1)
      setFed((n) => n + 1)
      audio[MUNCH[theme.name]]()
      const r = mouthRef.current?.getBoundingClientRect()
      onSuccess(r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined)
      later(() => setFoods((list) => list.map((f) => (f.id === food.id ? newFood(f.slot, f.kind) : f))), EAT_MS)
      later(() => setChomping((c) => Math.max(0, c - 1)), CHOMP_MS)
    } else if (overTrash(center)) {
      onMiss(`That's the trash can. The ${name} is over here.`)
    }
    // Otherwise it simply glides home: no drag means it renders at its slot, with a transition.
  }

  const mood: MonsterMood = chomping > 0 ? 'chomp' : near || drag ? 'excited' : 'open'
  const ready = w > 0 && h > 0

  return (
    <div
      ref={areaRef}
      className="relative h-full w-full touch-none overflow-hidden select-none"
      data-testid="monster-game"
      data-level={level}
    >
      {/* ground */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] rounded-t-[50%] bg-(--surface) opacity-70" />

      {ready && (
        <>
          <p className="pointer-events-none absolute inset-x-0 top-4 text-center text-2xl font-bold text-(--text) opacity-80">
            {drop.on === 'body' ? `Drag the food to the ${name}!` : `Drag the food to the ${name}’s mouth!`}
          </p>

          {trash && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: trash.x, top: trash.y }}
              data-testid="trash"
            >
              <TrashSprite size={trashSize} />
            </div>
          )}

          {/* monster */}
          <div
            className="pointer-events-none absolute"
            style={{ left: monsterCx - monsterSize / 2, top: monsterTop, width: monsterSize, height: monsterSize }}
            data-testid="monster"
            data-mood={mood}
          >
            <div key={chomping > 0 ? `chomp-${fed}` : 'breathe'} className={chomping > 0 ? 's3-chomp' : 's3-breathe'}>
              <MonsterSprite size={monsterSize} mood={mood} foreground={false} />
            </div>
            <div className="absolute inset-0">
              <MonsterForeground size={monsterSize} />
            </div>
          </div>

          {/* where the mouth is, for the success burst */}
          <div ref={mouthRef} className="pointer-events-none absolute h-0 w-0" style={{ left: mouth.x, top: mouth.y }} />

          {/* the mouth target: a pulsing ring shows exactly where to drop */}
          <div
            className="s3-ring pointer-events-none absolute rounded-full border-4 border-dashed"
            style={{
              left: zoneCenter.x,
              top: zoneCenter.y,
              width: zone,
              height: zone,
              borderColor: near ? '#fde047' : 'rgba(255, 255, 255, 0.9)',
              background: near ? 'rgba(253, 224, 71, 0.3)' : drop.on === 'body' ? 'transparent' : 'rgba(255, 255, 255, 0.18)',
              transition: 'width 0.3s, height 0.3s, left 0.3s, top 0.3s',
            }}
            data-testid="mouth-zone"
            data-radius={hitRadius}
          />

          {foods.map((food) => {
            const dragging = drag?.id === food.id
            const home = slotPos(food.slot)
            const pos = food.phase === 'eaten' ? mouth : dragging ? drag : home
            const scale = food.phase === 'eaten' ? 0.15 : dragging ? 1.12 : 1
            return (
              <div
                key={food.id}
                className={`absolute ${dragging ? 'z-20 cursor-grabbing' : 'z-10 cursor-grab'}`}
                style={{
                  left: pos.x,
                  top: pos.y,
                  width: foodSize,
                  height: foodSize,
                  transform: `translate(-50%, -50%) scale(${scale})`,
                  opacity: food.phase === 'eaten' ? 0 : 1,
                  transition: dragging
                    ? 'transform 0.15s'
                    : food.phase === 'eaten'
                      ? `left ${EAT_MS * 0.6}ms ease-in, top ${EAT_MS * 0.6}ms ease-in, transform ${EAT_MS}ms ease-in, opacity ${EAT_MS}ms ease-in`
                      : 'left 0.4s cubic-bezier(0.34, 1.4, 0.64, 1), top 0.4s cubic-bezier(0.34, 1.4, 0.64, 1), transform 0.2s',
                  filter: dragging ? 'drop-shadow(0 12px 10px rgba(0,0,0,0.35))' : 'drop-shadow(0 4px 4px rgba(0,0,0,0.2))',
                  pointerEvents: food.phase === 'eaten' ? 'none' : 'auto',
                }}
                onPointerDown={(e) => onPointerDown(food, e)}
                onPointerMove={onPointerMove}
                onPointerUp={(e) => onPointerUp(food, e)}
                onPointerCancel={endDrag}
                data-testid="food"
                data-slot={food.slot}
                data-phase={dragging ? 'drag' : food.phase}
              >
                <div className="s3-appear">
                  <FoodSprite size={foodSize} kind={food.kind} />
                </div>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
