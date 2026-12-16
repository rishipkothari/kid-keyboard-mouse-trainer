// === STICKERS ===
// The sticker book: one sticker for each theme's art (firefly, comet, owl, monster, snack...).
// A child picks one after finishing level 3 of any game. The collection is kept in localStorage,
// the app's only stored data, so the book fills up across visits.
import type { CSSProperties } from 'react'
import { ThemeContext } from '../themes/ThemeContext'
import { Sprite } from '../themes/sprites/Sprite'
import { THEMES, THEME_ORDER, type SpriteName, type Theme, type ThemeName } from '../themes/themes'

const STICKER_SPRITES: SpriteName[] = ['mascot', 'target', 'animal', 'critter', 'monster', 'bee', 'food', 'balloon', 'star']

export interface StickerDef {
  id: string
  theme: ThemeName
  sprite: SpriteName
}

/** Every sticker, one row per theme. */
export const STICKERS: StickerDef[] = THEME_ORDER.flatMap((theme) =>
  STICKER_SPRITES.map((sprite) => ({ id: `${theme}-${sprite}`, theme, sprite })),
)

export const STICKERS_PER_ROW = STICKER_SPRITES.length

/** Sticker id to how many times it was picked. */
export type Collection = Record<string, number>

const STORAGE_KEY = 'kcs-stickers-v1'

export function loadCollection(): Collection {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    if (!parsed || typeof parsed !== 'object') return {}
    const known = new Set(STICKERS.map((s) => s.id))
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(([id, n]) => known.has(id) && typeof n === 'number' && n > 0),
    ) as Collection
  } catch {
    return {} // storage blocked (private mode) or corrupt: start an empty book
  }
}

export function addSticker(id: string): Collection {
  const current = loadCollection()
  const next = { ...current, [id]: (current[id] ?? 0) + 1 }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Can't save: the sticker still shows for this visit.
  }
  return next
}

export function collectedCount(collection: Collection): number {
  return STICKERS.filter((s) => collection[s.id]).length
}

/** `count` stickers to choose from, new ones first, preferring the current theme for one of them. */
export function stickerChoices(collection: Collection, theme: ThemeName, count = 3): StickerDef[] {
  const shuffled = [...STICKERS].sort(() => Math.random() - 0.5)
  const fresh = shuffled.filter((s) => !collection[s.id])
  const pool = [...fresh, ...shuffled.filter((s) => collection[s.id])]
  const own = pool.find((s) => s.theme === theme)
  const picks = own ? [own, ...pool.filter((s) => s !== own)] : pool
  return picks.slice(0, count).sort(() => Math.random() - 0.5)
}

/** Light themes get a dark shadow, dark themes a pale one. */
function isLight(theme: Theme): boolean {
  return theme.name === 'farm'
}

/** Turns any sprite into a flat, faint shadow of itself: for counter slots and stickers not yet earned. */
export function shadowStyle(theme: Theme): CSSProperties {
  return isLight(theme)
    ? { filter: 'brightness(0)', opacity: 0.18 }
    : { filter: 'brightness(0) invert(1)', opacity: 0.2 }
}

/** A white die-cut border and a soft drop shadow, so the art looks like a real sticker. */
const STICKER_EDGE: CSSProperties = {
  filter:
    'drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 4px 4px rgba(0,0,0,0.35))',
}

interface ArtProps {
  sticker: StickerDef
  size: number
  /** False draws a shadow placeholder, in the colors of `on` (the theme of the page it sits on). */
  collected?: boolean
  on?: Theme
}

export function StickerArt({ sticker, size, collected = true, on }: ArtProps) {
  // Balloons are taller than wide; size them down to fit the same square.
  const artSize = sticker.sprite === 'balloon' ? size * 0.7 : size
  return (
    <span
      className="flex items-center justify-center"
      style={{ width: size, height: size, ...(collected ? STICKER_EDGE : shadowStyle(on ?? THEMES[sticker.theme])) }}
      data-awake="true"
    >
      <ThemeContext.Provider value={THEMES[sticker.theme]}>
        <Sprite name={sticker.sprite} size={artSize} />
      </ThemeContext.Provider>
    </span>
  )
}

interface BookProps {
  collection: Collection
  /** The theme of the page the book sits on, for the shadows */
  on: Theme
  /** Just picked: shown with a bounce */
  highlight?: string
  size?: number
}

/** The whole book: every sticker, earned ones in color, the rest as shadows to aim for. */
export function StickerBook({ collection, on, highlight, size = 64 }: BookProps) {
  return (
    <div className="flex flex-col items-center gap-3" data-testid="sticker-book">
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${STICKERS_PER_ROW}, minmax(0, 1fr))` }}>
        {STICKERS.map((s) => {
          const have = (collection[s.id] ?? 0) > 0
          return (
            <span
              key={s.id}
              className={`relative flex items-center justify-center rounded-2xl bg-(--bg)/40 p-1.5 ${
                s.id === highlight ? 'celebrate-new ring-4 ring-(--accent)' : ''
              }`}
              data-testid="sticker-slot"
              data-sticker={s.id}
              data-collected={have}
            >
              <StickerArt sticker={s} size={size} collected={have} on={on} />
            </span>
          )
        })}
      </div>
      <p className="text-lg font-bold opacity-80" data-testid="sticker-count">
        {collectedCount(collection)} of {STICKERS.length} stickers
      </p>
    </div>
  )
}
