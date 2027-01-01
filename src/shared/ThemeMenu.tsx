// === THEME MENU ===
// The theme drop-down in a game's header. The game carries on in the new theme, score and all.
import { useEffect, useRef } from 'react'
import { ThemeContext, useTheme } from '../themes/ThemeContext'
import { Sprite } from '../themes/sprites/Sprite'
import { THEMES, THEME_ORDER, type ThemeName } from '../themes/themes'

interface Props {
  open: boolean
  onOpen: (open: boolean) => void
  onChoose: (name: ThemeName) => void
}

export function ThemeMenu({ open, onOpen, onChoose }: Props) {
  const theme = useTheme()
  const ref = useRef<HTMLDivElement>(null)

  // Close on a click elsewhere or Escape.
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpen(false)
    }
    window.addEventListener('pointerdown', away, true)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', away, true)
      window.removeEventListener('keydown', onKey)
      // Let go of the button, so typing in a keyboard game can't press it.
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    }
  }, [open, onOpen])

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => onOpen(!open)}
        aria-label={`Theme: ${theme.label}`}
        aria-expanded={open}
        data-testid="theme-menu"
        className="flex h-14 cursor-pointer items-center gap-1.5 rounded-full bg-(--bg)/60 pr-3 pl-2 transition hover:scale-105 active:scale-95"
      >
        <Sprite name="mascot" size={38} />
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className={open ? 'rotate-180' : ''}>
          <path d="M5 9l7 7 7-7" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div
          role="group"
          aria-label="Theme"
          className="absolute top-full right-0 mt-3 flex w-44 flex-col gap-1 rounded-3xl bg-(--surface) p-2 shadow-2xl ring-2 ring-(--accent)"
        >
          {THEME_ORDER.map((name) => (
            <ThemeContext.Provider key={name} value={THEMES[name]}>
              <button
                type="button"
                onClick={() => {
                  onChoose(name)
                  onOpen(false)
                }}
                aria-pressed={name === theme.name}
                data-testid={`game-theme-${name}`}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-xl font-bold transition hover:scale-105 ${
                  name === theme.name ? 'bg-(--accent) text-(--accent-text)' : ''
                }`}
              >
                <Sprite name="mascot" size={40} />
                {THEMES[name].label}
              </button>
            </ThemeContext.Provider>
          ))}
        </div>
      )}
    </div>
  )
}
