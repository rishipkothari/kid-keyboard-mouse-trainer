// === STAGE 9: number key helpers ===
// One window keydown listener for the number games. Top-row digits and numpad digits both count
// (the numpad by its key code too, so it works with Num Lock off). Held-down repeats, shortcuts and
// every other key are ignored: in these games only digits are tries.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export const NUMBER_ROW = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'] as const

/** The digit a key event types, or null. */
export function digitFromEvent(e: KeyboardEvent): string | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null
  if (/^[0-9]$/.test(e.key)) return e.key
  if (/^Numpad[0-9]$/.test(e.code)) return e.code.slice(-1)
  return null
}

/** Calls onDigit with each fresh digit press while not paused. */
export function useNumberKeys(onDigit: (digit: string) => void, paused: boolean): void {
  const onDigitRef = useRef(onDigit)
  const pausedRef = useRef(paused)
  useLayoutEffect(() => {
    onDigitRef.current = onDigit
    pausedRef.current = paused
  })

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      // Space and Enter never press a focused button (like Back) during play.
      const shortcut = e.ctrlKey || e.metaKey || e.altKey
      if ((e.key === ' ' || e.key === 'Enter') && !shortcut && !pausedRef.current) e.preventDefault()
      if (e.repeat || pausedRef.current) return
      const digit = digitFromEvent(e)
      if (digit) onDigitRef.current(digit)
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [])
}

/**
 * True once `ms` have passed with `since` unchanged, while active.
 * Pass a value that changes on every key press and every new question.
 */
export function useIdleHint(since: unknown, active: boolean, ms: number): boolean {
  const [idleFor, setIdleFor] = useState<{ value: unknown } | null>(null)
  useEffect(() => {
    if (!active) return
    const t = window.setTimeout(() => setIdleFor({ value: since }), ms)
    return () => window.clearTimeout(t)
  }, [since, active, ms])
  return active && idleFor !== null && idleFor.value === since
}
