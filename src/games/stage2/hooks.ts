// === Stage 2 game helpers: element size, latest-value refs, frame loop, tracked timeouts ===
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

export interface Size {
  width: number
  height: number
}

/** Measures an element and keeps the size current as it resizes. */
export function useElementSize<T extends HTMLElement>(): [RefObject<T | null>, Size] {
  const ref = useRef<T>(null)
  const [size, setSize] = useState<Size>({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const r = el.getBoundingClientRect()
      setSize((s) => (s.width === r.width && s.height === r.height ? s : { width: r.width, height: r.height }))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, size]
}

/** A ref that always holds the latest value, for use inside loops and timers. */
export function useLatest<T>(value: T): RefObject<T> {
  const ref = useRef(value)
  useLayoutEffect(() => {
    ref.current = value
  })
  return ref
}

/**
 * Runs `onFrame(dt)` every animation frame while `running` is true. dt is in seconds,
 * capped so a stalled tab doesn't make things jump.
 */
export function useFrameLoop(onFrame: (dt: number) => void, running: boolean): void {
  const frame = useLatest(onFrame)
  useEffect(() => {
    if (!running) return
    let id = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      frame.current(dt)
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [running, frame])
}

/** setTimeout that is cleared automatically on unmount. Returns a function to schedule and one to cancel. */
export function useTimeouts() {
  const timers = useRef(new Set<number>())
  useEffect(() => {
    const set = timers.current
    return () => {
      set.forEach((t) => window.clearTimeout(t))
      set.clear()
    }
  }, [])
  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id)
      fn()
    }, ms)
    timers.current.add(id)
    return id
  }, [])
  const cancel = useCallback((id: number | undefined) => {
    if (id === undefined) return
    window.clearTimeout(id)
    timers.current.delete(id)
  }, [])
  return { later, cancel }
}

export function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
