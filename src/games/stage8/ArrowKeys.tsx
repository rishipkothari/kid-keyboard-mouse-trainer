// === STAGE 8: the on-screen arrow keys ===
// The four arrow keys in their real inverted-T layout (and an Enter key for Arrow Pick).
// The key just pressed lights up; a hinted key glows softly.
import { useCallback, useState, type CSSProperties, type ReactNode } from 'react'
import type { Arrow } from './grid'
import { useTimeouts } from '../stage4/keyboard'

const ROTATE: Record<Arrow, number> = { arrowup: 0, arrowright: 90, arrowdown: 180, arrowleft: 270 }

function ArrowGlyph({ dir }: { dir: Arrow }) {
  return (
    <svg viewBox="0 0 100 100" className="h-[55%] w-[55%]" aria-hidden="true">
      <path
        d="M50 12 L84 50 L62 50 L62 88 L38 88 L38 50 L16 50 Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinejoin="round"
        transform={`rotate(${ROTATE[dir]} 50 50)`}
      />
    </svg>
  )
}

function EnterGlyph() {
  return (
    <svg viewBox="0 0 100 60" className="w-[50%]" aria-hidden="true">
      <path d="M84 8 L84 34 L28 34" stroke="currentColor" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M34 18 L16 34 L34 50" stroke="currentColor" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

interface KeyProps {
  name: string
  pressed: boolean
  glow: boolean
  width: string
  height: string
  children: ReactNode
}

function Key({ name, pressed, glow, width, height, children }: KeyProps) {
  return (
    <div
      data-testid={`arrow-key-${name}`}
      data-pressed={pressed || undefined}
      data-glow={glow || undefined}
      className={`s8-key flex flex-col items-center justify-center rounded-2xl border-x-4 border-t-4 font-extrabold ${
        pressed
          ? 's8-key-down border-b-4 border-(--accent) bg-(--accent) text-(--accent-text)'
          : 'border-b-[10px] border-slate-300 border-b-slate-400 bg-gradient-to-b from-white to-slate-100 text-slate-700'
      } ${glow && !pressed ? 's8-key-glow' : ''}`}
      style={{ width, height }}
    >
      {children}
    </div>
  )
}

/** Lights a key for a moment each time it is pressed. Returns [the lit key, press(key)]. */
export function usePressedKey(): [string | null, (key: string) => void] {
  const [pressed, setPressed] = useState<{ key: string; id: number } | null>(null)
  const later = useTimeouts()
  const press = useCallback(
    (key: string) => {
      const id = Math.random()
      setPressed({ key, id })
      later(() => setPressed((p) => (p?.id === id ? null : p)), 220)
    },
    [later],
  )
  return [pressed?.key ?? null, press]
}

interface Props {
  /** The key being pressed right now */
  pressed: string | null
  /** A key to glow as a hint */
  glow?: Arrow | null
  /** Show an Enter key beside the arrows */
  enter?: boolean
  /** One key's size, as a CSS length */
  unit?: string
}

/** The arrow cluster: Up on top, Left / Down / Right below; Enter to the right when asked. */
export function ArrowKeys({ pressed, glow = null, enter = false, unit = 'min(8vh, 4.5rem)' }: Props) {
  const key = (dir: Arrow) => (
    <Key name={dir} pressed={pressed === dir} glow={glow === dir} width={unit} height={unit}>
      <ArrowGlyph dir={dir} />
    </Key>
  )
  return (
    <div className="flex items-end gap-[calc(var(--u)*0.6)]" style={{ '--u': unit } as CSSProperties} aria-hidden="true" data-testid="arrow-keys">
      <div className="flex flex-col items-center gap-[calc(var(--u)*0.08)]">
        {key('arrowup')}
        <div className="flex gap-[calc(var(--u)*0.08)]">
          {key('arrowleft')}
          {key('arrowdown')}
          {key('arrowright')}
        </div>
      </div>
      {enter && (
        <Key name="enter" pressed={pressed === 'enter'} glow={false} width={`calc(${unit} * 1.7)`} height={`calc(${unit} * 2.08)`}>
          <EnterGlyph />
          <span style={{ fontSize: `calc(${unit} * 0.3)` }}>Enter</span>
        </Key>
      )}
    </div>
  )
}
