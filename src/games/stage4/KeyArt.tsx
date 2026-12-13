// === STAGE 4: key pictures for Key Critters ===
// Level 1: a giant letter on a solid tile. Level 2: the letter plus a faint keyboard map.
// Level 3: an illustrated key cap shaped like the real key (wide space bar, arrow keys, Enter).
import { KEYBOARD_ROWS, isSpecial, keyLabel } from './keys'

/** Solid accent tile with a giant letter. `size` is a CSS length. */
export function LetterTile({ letter, size }: { letter: string; size: string }) {
  return (
    <div
      className="flex items-center justify-center rounded-[18%] bg-(--accent) font-extrabold text-(--accent-text) shadow-2xl"
      style={{ width: size, height: size, fontSize: `calc(${size} * 0.62)`, lineHeight: 1 }}
    >
      {letter.toUpperCase()}
    </div>
  )
}

/** A faint QWERTY map with the target key lit up. */
export function KeyboardMap({ target }: { target: string }) {
  return (
    <div className="flex flex-col items-center gap-[0.35rem] rounded-3xl bg-(--surface)/60 p-3" aria-hidden="true" data-testid="keyboard-map">
      {KEYBOARD_ROWS.map((row, r) => (
        <div key={r} className="flex gap-[0.35rem]" style={{ marginLeft: `${r * 1.1}rem` }}>
          {row.map((k) => {
            const lit = k === target
            return (
              <div
                key={k}
                data-lit={lit || undefined}
                className={`flex h-[clamp(1.6rem,5vh,2.6rem)] w-[clamp(1.6rem,5vh,2.6rem)] items-center justify-center rounded-lg text-[clamp(0.8rem,2.4vh,1.2rem)] font-bold ${
                  lit
                    ? 's4-breathe bg-(--accent) text-(--accent-text) shadow-lg ring-4 ring-(--accent)/40'
                    : 'border-2 border-(--text)/25 text-(--text)/35'
                }`}
              >
                {k.toUpperCase()}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

const ARROW_ROTATE: Record<string, number> = { arrowup: 0, arrowright: 90, arrowdown: 180, arrowleft: 270 }

function ArrowIcon({ dir, size }: { dir: string; size: string }) {
  return (
    <svg viewBox="0 0 100 100" style={{ width: size, height: size }} aria-hidden="true">
      <g transform={`rotate(${ARROW_ROTATE[dir] ?? 0} 50 50)`}>
        <path
          d="M50 12 L84 50 L62 50 L62 88 L38 88 L38 50 L16 50 Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

function EnterIcon({ size }: { size: string }) {
  return (
    <svg viewBox="0 0 100 60" style={{ width: size, height: `calc(${size} * 0.6)` }} aria-hidden="true">
      <path d="M84 8 L84 34 L28 34" stroke="currentColor" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M34 18 L16 34 L34 50" stroke="currentColor" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** A light 3D key cap, sized to the real key's shape. */
export function KeyCap({ keyName, unit }: { keyName: string; unit: string }) {
  const special = isSpecial(keyName)
  const wide = keyName === 'space' ? 3.4 : keyName === 'enter' ? 1.9 : 1
  const tall = keyName === 'space' ? 0.55 : 1
  return (
    <div
      className="flex flex-col items-center justify-center gap-[4%] rounded-[1.4rem] border-x-4 border-t-4 border-b-[14px] border-slate-300 border-b-slate-400 bg-gradient-to-b from-white to-slate-100 font-extrabold text-slate-800 shadow-2xl ring-8 ring-(--accent)"
      style={{ width: `calc(${unit} * ${wide})`, height: `calc(${unit} * ${tall})`, lineHeight: 1 }}
    >
      {keyName.startsWith('arrow') ? (
        <ArrowIcon dir={keyName} size={`calc(${unit} * 0.55)`} />
      ) : keyName === 'enter' ? (
        <>
          <EnterIcon size={`calc(${unit} * 0.5)`} />
          <span style={{ fontSize: `calc(${unit} * 0.22)` }}>Enter</span>
        </>
      ) : keyName === 'space' ? (
        <span style={{ fontSize: `calc(${unit} * 0.22)` }} className="tracking-wide">
          Space
        </span>
      ) : (
        <span style={{ fontSize: `calc(${unit} * ${special ? 0.3 : 0.6})` }}>{keyLabel(keyName)}</span>
      )}
    </div>
  )
}
