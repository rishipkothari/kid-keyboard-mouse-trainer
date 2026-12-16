// === STAGE 9: the on-screen number row ===
// 1 2 3 4 5 6 7 8 9 0, drawn like the keyboard's top row. The key just pressed flashes;
// a hinted key glows and breathes so the child can find it on the real keyboard.
import { NUMBER_ROW } from './numbers'

export interface Pressed {
  key: string
  /** Changes on every press, so pressing the same key again flashes again */
  id: number
  right: boolean
}

export function NumberRow({ pressed, hint }: { pressed: Pressed | null; hint: string | null }) {
  return (
    <div
      className="flex gap-[min(0.9vw,0.6rem)] rounded-3xl bg-(--surface)/70 p-[min(1.2vw,0.8rem)] shadow-lg"
      data-testid="number-row"
      aria-hidden="true"
    >
      {NUMBER_ROW.map((k) => {
        const flash = pressed?.key === k
        const glow = hint === k
        return (
          <div
            key={flash ? `${k}-${pressed.id}` : k}
            data-testid="num-key"
            data-key={k}
            data-lit={flash || undefined}
            data-hint={glow || undefined}
            className={`flex items-center justify-center rounded-xl border-b-[5px] font-extrabold ${
              glow
                ? 's4-breathe border-black/30 bg-(--accent) text-(--accent-text) ring-4 ring-(--accent)/50'
                : 'border-black/25 bg-(--bg)/60 text-(--text)'
            } ${flash ? (pressed.right ? 's9-press-right' : 's9-press-wrong') : ''}`}
            style={{
              width: 'clamp(2.4rem, min(7.5vh, 7vw), 4.4rem)',
              height: 'clamp(2.4rem, min(7.5vh, 7vw), 4.4rem)',
              fontSize: 'clamp(1.2rem, min(4.2vh, 4vw), 2.3rem)',
            }}
          >
            {k}
          </div>
        )
      })}
    </div>
  )
}
