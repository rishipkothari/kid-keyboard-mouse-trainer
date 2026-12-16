// === GAME 5: CATCH THE BEE (precision + scroll) ===
// Bees hop between nearby flowers in a garden. Click a bee to catch it (poof!), and a new one
// arrives somewhere. From level 2 the garden is taller than the game area: scroll to find bees.
// Bees in rows not yet scrolled into view wait still until they are seen. At level 3 bees
// sometimes duck into a flower for a moment (hidden and not clickable) and pop back out.
import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useAudio } from '../audio/useAudio'
import { useTheme } from '../themes/ThemeContext'
import type { ThemeName } from '../themes/themes'
import { BeeSprite, FLOWER_HEAD, FlowerSprite } from '../themes/sprites/stage3/garden'
import { layoutGarden, nearestFlower, neighbors, pickRandom, type Flower, type GardenLayout } from './stage3/garden'
import { useElementSize, useTimeouts } from './stage3/useElementSize'
import type { GameProps } from './types'
import './stage3/stage3.css'

const BEE_SIZE = { 1: 50, 2: 35, 3: 25 } as const
/** Flying speed, px per second */
const BEE_SPEED = { 1: 70, 2: 120, 3: 190 } as const
/** Average pause on a flower, ms */
const BEE_REST = { 1: 1500, 2: 1000, 3: 650 } as const
const BEE_COUNT = { 1: 2, 2: 3, 3: 4 } as const
/** Garden height in game-area heights: 1 = no scroll, 2 = one scroll, 3 = two scrolls */
const SCREENS = { 1: 1, 2: 2, 3: 3 } as const
const HIDE_CHANCE = 0.4
const HIDE_MS = 1200
const SPAWN_MS = 450
const POOF_MS = 600

interface Bee {
  id: number
  x: number
  y: number
  /** Key of the flower it sits on or flies to */
  flower: string
  phase: 'rest' | 'fly' | 'hide'
  until: number
  dir: 1 | -1
  /** False until its row has been scrolled into view */
  started: boolean
  wobble: number
}

interface Poof {
  id: number
  x: number
  y: number
  size: number
}

let nextId = 1

/** Where a bee hovers over a flower: just above its head. */
function perch(f: Flower): { x: number; y: number } {
  return { x: f.x, y: f.y - f.size * 0.16 }
}

const GARDEN_BG: Record<ThemeName, string> = {
  forest: 'linear-gradient(#2f6b3f, #234f30)',
  space:
    'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1.6px) 0 0 / 70px 70px, radial-gradient(circle, rgba(196,181,253,0.7) 1px, transparent 1.6px) 35px 35px / 90px 90px, linear-gradient(#17173f, #0d0d2b)',
  farm: 'linear-gradient(#c7e9a4, #a5d67e)',
}

const ROW_GROUND: Record<ThemeName, string> = {
  forest: 'rgba(20, 50, 28, 0.55)',
  space: 'rgba(124, 58, 237, 0.25)',
  farm: 'rgba(120, 80, 30, 0.22)',
}

const FlowerField = memo(function FlowerField({ layout, theme }: { layout: GardenLayout; theme: ThemeName }) {
  return (
    <>
      {Array.from({ length: layout.rows }, (_, row) => (
        <div
          key={`ground-${row}`}
          className="pointer-events-none absolute inset-x-[2%] rounded-[50%]"
          style={{
            // A soft mound of earth just under the stems.
            top: layout.rowHeight * (row + 0.42) + (layout.flowers[0]?.size ?? 0) * 0.56,
            height: layout.rowHeight * 0.12,
            background: ROW_GROUND[theme],
            filter: 'blur(4px)',
          }}
        />
      ))}
      {layout.flowers.map((f) => (
        <div
          key={f.key}
          className="pointer-events-none absolute"
          style={{ left: f.x - f.size * FLOWER_HEAD.x, top: f.y - f.size * FLOWER_HEAD.y, width: f.size, height: f.size }}
          data-testid="flower"
        >
          <div className="s3-sway" style={{ animationDelay: `${-((f.row * 7 + f.col * 3) % 10) * 0.3}s` }}>
            <FlowerSprite size={f.size} kind={f.kind} />
          </div>
        </div>
      ))}
    </>
  )
})

export function CatchTheBee({ level, onSuccess, paused }: GameProps) {
  const audio = useAudio()
  const theme = useTheme()
  const later = useTimeouts()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const { w, h } = useElementSize(scrollerRef)
  const screens = SCREENS[level]

  const layout = useMemo(() => (w > 0 && h > 0 ? layoutGarden(w, h, screens) : null), [w, h, screens])

  const beesRef = useRef<Bee[]>([])
  const [bees, setBees] = useState<Bee[]>([])
  const [poofs, setPoofs] = useState<Poof[]>([])
  const [scrollTop, setScrollTop] = useState(0)
  const activeRows = useRef(new Set<number>())
  const pendingSpawns = useRef(0)
  const levelRef = useRef(level)
  useEffect(() => {
    levelRef.current = level
  }, [level])
  const lastHover = useRef(0)

  const commit = useCallback((next: Bee[]) => {
    beesRef.current = next
    setBees(next)
  }, [])

  // Rows of flowers "wake up" (their bees start moving) once scrolled into view.
  useEffect(() => {
    const root = scrollerRef.current
    if (!root || !layout) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) activeRows.current.add(Number((e.target as HTMLElement).dataset.row))
        }
      },
      { root, threshold: 0.4 },
    )
    root.querySelectorAll('[data-row]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [layout])

  /** Picks a flower for a new bee: keep at least one bee in view, and (once scrolling is on) one below. */
  const spawn = useCallback(() => {
    pendingSpawns.current = Math.max(0, pendingSpawns.current - 1)
    const scroller = scrollerRef.current
    if (!layout || !scroller) return
    const current = beesRef.current
    if (current.length >= BEE_COUNT[levelRef.current]) return
    const top = scroller.scrollTop
    const bottom = top + scroller.clientHeight
    const taken = new Set(current.map((b) => b.flower))
    const free = layout.flowers.filter((f) => !taken.has(f.key))
    const isInView = (y: number) => y > top + 30 && y < bottom - 40
    const inView = free.filter((f) => isInView(perch(f).y))
    const outOfView = free.filter((f) => !isInView(perch(f).y))
    const beesInView = current.filter((b) => isInView(b.y)).length
    const beesOutOfView = current.length - beesInView

    let pool = free
    if (layout.height <= scroller.clientHeight + 1 || beesInView === 0) pool = inView
    else if (beesOutOfView === 0) pool = outOfView
    const f = pickRandom(pool.length ? pool : free)
    if (!f) return
    const p = perch(f)
    const bee: Bee = {
      id: nextId++,
      x: p.x,
      y: p.y,
      flower: f.key,
      phase: 'rest',
      until: 0,
      dir: Math.random() < 0.5 ? 1 : -1,
      started: false,
      wobble: 0,
    }
    commit([...current, bee])
  }, [layout, commit])

  // The animation loop: bees fly, rest, duck; missing bees get replaced.
  useEffect(() => {
    if (paused || !layout) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const lvl = levelRef.current
      const speed = BEE_SPEED[lvl]
      const rest = BEE_REST[lvl]
      const taken = new Set(beesRef.current.map((b) => b.flower))

      const next = beesRef.current.map((b0): Bee => {
        const b = { ...b0 }
        let home = layout.byKey.get(b.flower)
        if (!home) {
          // The garden was re-laid out (resize): settle on the nearest flower.
          home = nearestFlower(layout, b.x, b.y)
          if (!home) return b
          b.flower = home.key
        }
        if (!b.started) {
          if (!activeRows.current.has(home.row)) return b
          b.started = true
          b.until = now + rest * (0.3 + Math.random() * 0.5)
        }
        b.wobble = Math.sin(now / 110 + b.id) * (b.phase === 'fly' ? 4 : 2.5)

        if (b.phase === 'rest' && now >= b.until) {
          const options = neighbors(layout, home).filter((f) => !taken.has(f.key))
          const target = pickRandom(options)
          if (target) {
            taken.delete(b.flower)
            taken.add(target.key)
            b.flower = target.key
            b.phase = 'fly'
            if (Math.abs(target.x - b.x) > 2) b.dir = target.x > b.x ? 1 : -1
          } else {
            b.until = now + rest * 0.5
          }
        } else if (b.phase === 'fly') {
          const p = perch(home)
          const dx = p.x - b.x
          const dy = p.y - b.y
          const dist = Math.hypot(dx, dy)
          const step = speed * dt
          if (dist <= step) {
            b.x = p.x
            b.y = p.y
            if (lvl === 3 && Math.random() < HIDE_CHANCE) {
              b.phase = 'hide'
              b.until = now + HIDE_MS * (0.8 + Math.random() * 0.4)
            } else {
              b.phase = 'rest'
              b.until = now + rest * (0.6 + Math.random() * 0.8)
            }
          } else {
            b.x += (dx / dist) * step
            b.y += (dy / dist) * step
          }
        } else if (b.phase === 'hide' && now >= b.until) {
          b.phase = 'rest'
          b.until = now + rest * 0.6
        }
        return b
      })
      commit(next)

      if (next.length + pendingSpawns.current < BEE_COUNT[lvl]) {
        pendingSpawns.current += 1
        later(spawn, SPAWN_MS)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [paused, layout, commit, spawn, later])

  const catchBee = (bee: Bee, el: HTMLElement) => {
    if (paused || bee.phase === 'hide') return
    commit(beesRef.current.filter((b) => b.id !== bee.id))
    const size = BEE_SIZE[level]
    setPoofs((list) => [...list, { id: bee.id, x: bee.x, y: bee.y + bee.wobble, size }])
    later(() => setPoofs((list) => list.filter((p) => p.id !== bee.id)), POOF_MS)
    const r = el.getBoundingClientRect()
    onSuccess({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }

  const size = BEE_SIZE[level]
  const hitBox = Math.round(size * 1.6)
  const viewH = h
  const hiddenBelow = bees.some((b) => b.y - size / 2 > scrollTop + viewH)
  const hiddenAbove = bees.some((b) => b.y + size / 2 < scrollTop)
  const noneInView = !bees.some((b) => b.y + size / 2 >= scrollTop && b.y - size / 2 <= scrollTop + viewH)

  return (
    <div className="relative h-full w-full select-none" data-testid="bee-game" data-level={level}>
      <div
        ref={scrollerRef}
        className="absolute inset-0 overflow-x-hidden overflow-y-auto"
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        data-testid="garden-scroll"
      >
        {layout && (
          <div
            className="relative w-full overflow-hidden"
            style={{ height: layout.height, background: GARDEN_BG[theme.name] }}
            data-testid="garden"
          >
            {Array.from({ length: layout.rows }, (_, row) => (
              <div
                key={row}
                data-row={row}
                className="pointer-events-none absolute inset-x-0"
                style={{ top: row * layout.rowHeight, height: layout.rowHeight }}
              />
            ))}
            <FlowerField layout={layout} theme={theme.name} />

            {bees.map((b) => {
              const hidden = b.phase === 'hide'
              const home = layout.byKey.get(b.flower)
              // Ducking: slide down into the flower's head and shrink away.
              const y = hidden && home ? home.y : b.y + b.wobble
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-label="Bee"
                  className="absolute flex cursor-pointer items-center justify-center"
                  style={{
                    left: b.x,
                    top: y,
                    width: hitBox,
                    height: hitBox,
                    transform: 'translate(-50%, -50%)',
                    pointerEvents: hidden ? 'none' : 'auto',
                    zIndex: 5,
                  }}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    catchBee(b, e.currentTarget)
                  }}
                  onPointerEnter={() => {
                    const now = performance.now()
                    if (now - lastHover.current > 500) {
                      lastHover.current = now
                      audio.hover()
                    }
                  }}
                  data-testid="bee"
                  data-bee-id={b.id}
                  data-hidden={hidden}
                  data-started={b.started}
                  data-garden-y={Math.round(b.y)}
                >
                  <span
                    className="block"
                    style={{
                      transform: `scale(${hidden ? 0.15 : 1}) scaleX(${b.dir})`,
                      opacity: hidden ? 0 : 1,
                      transition: 'transform 0.25s, opacity 0.25s',
                    }}
                  >
                    <span className="s3-appear block" style={{ filter: 'drop-shadow(0 0 4px rgba(255, 255, 255, 0.8))' }}>
                      <BeeSprite size={size} animated={b.started} />
                    </span>
                  </span>
                </button>
              )
            })}

            {poofs.map((p) => (
              <div key={p.id} className="pointer-events-none absolute" style={{ left: p.x, top: p.y }} data-testid="poof">
                <div
                  className="s3-poof absolute rounded-full border-[6px] border-(--accent) bg-white/40"
                  style={{ width: p.size * 2.4, height: p.size * 2.4 }}
                />
                {Array.from({ length: 8 }, (_, i) => {
                  const a = (i / 8) * Math.PI * 2
                  const puff = Math.max(16, p.size * 0.6)
                  return (
                    <span
                      key={i}
                      className={`s3-puff absolute rounded-full ${i % 2 ? 'bg-white' : 'bg-(--accent)'}`}
                      style={
                        {
                          width: puff,
                          height: puff,
                          left: -puff / 2,
                          top: -puff / 2,
                          '--dx': `${Math.cos(a) * Math.max(40, p.size * 1.5)}px`,
                          '--dy': `${Math.sin(a) * Math.max(40, p.size * 1.5)}px`,
                        } as CSSProperties
                      }
                    />
                  )
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {hiddenBelow && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-28 z-10 flex justify-center"
          data-testid="scroll-hint"
          data-direction="down"
        >
          <div className="s3-bounce flex items-center gap-3 rounded-full bg-(--accent) px-6 py-3 text-2xl font-extrabold text-(--accent-text) shadow-lg">
            <ArrowIcon down />
            Scroll down! More bees!
            <ArrowIcon down />
          </div>
        </div>
      )}
      {hiddenAbove && !hiddenBelow && noneInView && (
        <div
          className="pointer-events-none absolute inset-x-0 top-4 z-10 flex justify-center"
          data-testid="scroll-hint"
          data-direction="up"
        >
          <div className="s3-bounce flex items-center gap-3 rounded-full bg-(--accent) px-6 py-3 text-2xl font-extrabold text-(--accent-text) shadow-lg">
            <ArrowIcon />
            Scroll up! More bees!
            <ArrowIcon />
          </div>
        </div>
      )}
    </div>
  )
}

function ArrowIcon({ down = false }: { down?: boolean }) {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: down ? undefined : 'rotate(180deg)' }}>
      <path d="M12 4v14M5 12l7 7 7-7" stroke="currentColor" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
