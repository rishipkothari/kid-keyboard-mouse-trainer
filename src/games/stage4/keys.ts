// === STAGE 4: Key Critters key sets ===
import type { Level } from '../../shared/useDifficulty'

export const HOME_ROW = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'] as const
export const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('')
export const SPECIAL_KEYS = ['space', 'enter', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'] as const

export const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((r) => r.split(''))

export function keySet(level: Level): string[] {
  if (level === 1) return [...HOME_ROW]
  if (level === 2) return ALPHABET
  return [...ALPHABET, ...SPECIAL_KEYS]
}

export function isSpecial(key: string): boolean {
  return (SPECIAL_KEYS as readonly string[]).includes(key)
}

/** What to call a key out loud / on screen. */
export function keyLabel(key: string): string {
  switch (key) {
    case 'space':
      return 'Space'
    case 'enter':
      return 'Enter'
    case 'arrowup':
      return 'Up'
    case 'arrowdown':
      return 'Down'
    case 'arrowleft':
      return 'Left'
    case 'arrowright':
      return 'Right'
    default:
      return key.toUpperCase()
  }
}
