// === BIG POINTER ===
// A large arrow drawn in place of the system mouse pointer, sized to the screen, plus "sonar" rings that
// show where it is when the mouse has been still for a while in a mouse game.
// It is drawn by the page rather than set as a CSS cursor because browsers cap cursor images at 128px and
// swap big ones for the small system arrow near the window's edges.
import { useEffect, useRef, useState } from 'react'
import './pointer.css'

/** Still for this long in a mouse game: the rings start. */
const LOST_MS = 6000
/** Pointer height as a share of the screen's height: about 40px at 800x600, 70px at 1080p, 140px at 4K. */
const SCREEN_SHARE = 0.065
/** In a small window on a big screen, never more than this share of the window. */
const WINDOW_SHARE = 0.12
const MIN_SIZE = 36
const MAX_SIZE = 200

const CLICKABLE = '.cursor-pointer, .cursor-grab, .cursor-grabbing'

export function pointerSize(screenW: number, screenH: number, windowW: number, windowH: number): number {
  const size = Math.min(Math.min(screenW, screenH) * SCREEN_SHARE, Math.min(windowW, windowH) * WINDOW_SHARE)
  return Math.round(Math.max(MIN_SIZE, Math.min(MAX_SIZE, size)))
}

const sizeNow = () => pointerSize(window.screen.width, window.screen.height, window.innerWidth, window.innerHeight)

interface Props {
  /** Show the rings when the mouse is still (mouse games) */
  findable: boolean
}

export function BigPointer({ findable }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const at = useRef<{ x: number; y: number } | null>(null)
  const [size, setSize] = useState(sizeNow)
  /** False until a mouse moves, after a touch, and while the mouse is outside the window */
  const [visible, setVisible] = useState(false)
  const [lost, setLost] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const resize = () => setSize(sizeNow())

    // Moved directly rather than through React state, to keep up with the hand.
    const track = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setVisible(false)
        return
      }
      at.current = { x: e.clientX, y: e.clientY }
      const el = ref.current
      if (el) {
        el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
        el.dataset.over = String(e.target instanceof Element && e.target.closest(CLICKABLE) !== null)
      }
      root.dataset.bigPointer = 'true' // hides the system pointer
      setVisible(true)
    }
    const leave = () => setVisible(false)
    const enter = () => resize() // the window may have moved to another screen

    window.addEventListener('pointermove', track, true)
    window.addEventListener('pointerdown', track, true)
    window.addEventListener('pointerover', track, true) // something slid under a still mouse
    window.addEventListener('resize', resize)
    root.addEventListener('mouseleave', leave)
    root.addEventListener('mouseenter', enter)
    return () => {
      window.removeEventListener('pointermove', track, true)
      window.removeEventListener('pointerdown', track, true)
      window.removeEventListener('pointerover', track, true)
      window.removeEventListener('resize', resize)
      root.removeEventListener('mouseleave', leave)
      root.removeEventListener('mouseenter', enter)
      delete root.dataset.bigPointer
    }
  }, [])

  useEffect(() => {
    if (!findable) return
    let timer = 0
    let last = at.current
    const active = () => {
      window.clearTimeout(timer)
      setLost(false)
      timer = window.setTimeout(() => setLost(true), LOST_MS)
    }
    const moved = (e: PointerEvent) => {
      // Browsers also send moves when the page changes under a still mouse; those don't count.
      if (last && last.x === e.clientX && last.y === e.clientY) return
      last = { x: e.clientX, y: e.clientY }
      active()
    }
    active()
    window.addEventListener('pointermove', moved, true)
    window.addEventListener('pointerdown', active, true)
    window.addEventListener('wheel', active, { capture: true, passive: true })
    return () => {
      window.clearTimeout(timer)
      setLost(false)
      window.removeEventListener('pointermove', moved, true)
      window.removeEventListener('pointerdown', active, true)
      window.removeEventListener('wheel', active, true)
    }
  }, [findable])

  return (
    <div
      ref={ref}
      className="big-pointer"
      style={{ visibility: visible ? 'visible' : 'hidden' }}
      data-testid="big-pointer"
      data-size={size}
      data-lost={lost}
      aria-hidden="true"
    >
      {lost && (
        <div data-testid="pointer-sonar">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="pointer-ring"
              style={{ width: size * 6, height: size * 6, margin: -size * 3, animationDelay: `${i * 0.45}s` }}
            />
          ))}
        </div>
      )}
      {/* The arrow's tip, at (3, 2) in the drawing, sits exactly on the mouse position. */}
      <svg
        className="pointer-arrow"
        viewBox="0 0 23 31"
        height={size}
        width={(size * 23) / 31}
        style={{ left: (-3 * size) / 31, top: (-2 * size) / 31 }}
      >
        <path d="M3 2V25L8.5 19.8L12.2 28.3L16.3 26.5L12.7 18.3H20Z" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
