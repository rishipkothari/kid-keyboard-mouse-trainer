// === STAGE 4: shared keyboard helpers ===
// One window keydown listener per game, with the rules every keyboard game shares:
// held-down repeats and lone modifiers are ignored, shortcuts are left to the browser,
// and Space / Enter / arrows never scroll the page or press a focused button.
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'

/** Keys that are neither right nor wrong. */
const IGNORED = new Set([
  'Shift',
  'Control',
  'Alt',
  'AltGraph',
  'Meta',
  'OS',
  'Fn',
  'FnLock',
  'Hyper',
  'Super',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'Tab',
  'Escape',
  'ContextMenu',
  'Dead',
  'Unidentified',
  'Process',
])

const NO_DEFAULT = new Set([' ', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])

/**
 * A key event as a short lowercase name: 'a'..'z', other printable characters as themselves,
 * 'space', 'enter', 'arrowup' (etc.), or other key names lowercased ('backspace').
 * Returns null for keys games should ignore.
 */
export function keyFromEvent(e: KeyboardEvent): string | null {
  if (IGNORED.has(e.key)) return null
  if (e.ctrlKey || e.metaKey || e.altKey) return null // a grown-up's shortcut
  if (/^F\d{1,2}$/.test(e.key)) return null
  if (e.key === ' ') return 'space'
  if (e.key.length === 1) return e.key.toLowerCase()
  return e.key.toLowerCase()
}

/** True for a single letter a–z. */
export function isLetter(key: string): boolean {
  return /^[a-z]$/.test(key)
}

/** Calls onKey with each fresh key press while not paused. */
export function useGameKeys(onKey: (key: string) => void, paused: boolean): void {
  const onKeyRef = useRef(onKey)
  const pausedRef = useRef(paused)
  // Layout effect: the newest handler is in place before the next key event can arrive.
  useLayoutEffect(() => {
    onKeyRef.current = onKey
    pausedRef.current = paused
  })

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      // Arrows never scroll. Space and Enter are kept from scrolling or pressing a focused
      // button during play, but work normally on the round-complete overlay.
      const shortcut = e.ctrlKey || e.metaKey || e.altKey
      if (NO_DEFAULT.has(e.key) && !shortcut && (e.key.startsWith('Arrow') || !pausedRef.current)) e.preventDefault()
      if (e.repeat || pausedRef.current) return
      const key = keyFromEvent(e)
      if (key) onKeyRef.current(key)
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [])
}

/** Fisher–Yates shuffle into a new array. */
export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** A random item, never equal to `not` when there is any other choice. */
export function pickOther<T>(items: readonly T[], not: T | null): T {
  const choices = items.length > 1 ? items.filter((x) => x !== not) : items
  return choices[Math.floor(Math.random() * choices.length)]
}

/** Gentle side-to-side shake with the Web Animations API (restarts cleanly on every call). */
export function shakeElement(el: Element | null): void {
  el?.animate(
    [
      { transform: 'translateX(0)' },
      { transform: 'translateX(-12px)' },
      { transform: 'translateX(12px)' },
      { transform: 'translateX(-8px)' },
      { transform: 'translateX(8px)' },
      { transform: 'translateX(0)' },
    ],
    { duration: 420, easing: 'ease-in-out' },
  )
}

/** Timeouts that are all cleared on unmount. */
export function useTimeouts(): (fn: () => void, ms: number) => void {
  const timers = useRef(new Set<number>())
  useEffect(() => {
    const set = timers.current
    return () => {
      set.forEach((t) => window.clearTimeout(t))
      set.clear()
    }
  }, [])
  return useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id)
      fn()
    }, ms)
    timers.current.add(id)
  }, [])
}
