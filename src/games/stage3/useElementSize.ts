// Measures an element's size with a ResizeObserver, so games fit the area the shell gives them.
import { useEffect, useState, type RefObject } from 'react'

export interface Size {
  w: number
  h: number
}

export function useElementSize(ref: RefObject<HTMLElement | null>): Size {
  const [size, setSize] = useState<Size>({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return size
}

/** Timeouts that are all cleared on unmount. */
export function useTimeouts() {
  const [timers] = useState(() => new Set<number>())
  useEffect(
    () => () => {
      timers.forEach((t) => window.clearTimeout(t))
      timers.clear()
    },
    [timers],
  )
  return (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id)
      fn()
    }, ms)
    timers.add(id)
  }
}
