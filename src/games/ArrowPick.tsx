// === GAME: ARROW PICK ===
// A practical menu skill: move a highlight box over pictures with the arrow keys, press Enter to choose.
// Level 1: one row of 3 (left and right only). Level 2: 2 x 3. Level 3: 3 x 4.
// Enter on the asked-for picture: it bounces and a new picture is asked for. Enter on another one: it shakes
// its head (just that at level 1; a gentle miss later). Bumping the edge is a tiny bonk, never a miss.
import { useCallback, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useAudio } from '../audio/useAudio'
import { useTheme } from '../themes/ThemeContext'
import { PICTURES, type Picture } from '../themes/sprites/stage8/Pictures'
import { ArrowKeys, usePressedKey } from './stage8/ArrowKeys'
import { inBounds, isArrow, step, type Cell } from './stage8/grid'
import { pickOther, shuffle, useGameKeys } from './stage4/keyboard'
import './stage8/stage8.css'
import { wordKey, type PromptKey } from '../voice/prompts'
import { useInstruction, voice } from '../voice/voice'
import type { GameProps } from './types'

const GRIDS = {
  1: { rows: 1, cols: 3, cell: 'min(24vh, 13rem)' },
  2: { rows: 2, cols: 3, cell: 'min(19vh, 10.5rem)' },
  3: { rows: 3, cols: 4, cell: 'min(14.5vh, 8.5rem)' },
} as const

interface Reaction {
  id: number
  index: number
  kind: 'yes' | 'no'
}

export function ArrowPick(props: GameProps) {
  // A fresh set of pictures for each level.
  return <PickBoard key={props.level} {...props} />
}

function PickBoard({ level, onSuccess, onMiss, paused }: GameProps) {
  const { rows, cols, cell } = GRIDS[level]
  const count = rows * cols
  const theme = useTheme()
  const audio = useAudio()
  const pictures = useMemo<Picture[]>(() => shuffle(PICTURES[theme.name]).slice(0, count), [theme.name, count])
  const [state, setStateRaw] = useState(() => {
    const at = { row: 0, col: Math.floor(cols / 2) }
    const all = Array.from({ length: count }, (_, i) => i)
    return { at, target: pickOther(all, at.col), prompt: 0 }
  })
  const stateRef = useRef(state)
  const setState = (s: typeof state) => {
    stateRef.current = s
    setStateRaw(s)
  }
  const [reaction, setReaction] = useState<Reaction | null>(null)
  const [bonk, setBonk] = useState<{ id: number; dx: number; dy: number } | null>(null)
  const [wrong, setWrong] = useState(0)
  const [pressed, press] = usePressedKey()
  const cellEls = useRef<(HTMLDivElement | null)[]>([])
  const eventId = useRef(0)

  const onKey = useCallback(
    (key: string) => {
      const s = stateRef.current
      if (isArrow(key)) {
        press(key)
        const to = step(s.at, key)
        eventId.current += 1
        if (!inBounds(to, rows, cols)) {
          const d = step({ row: 0, col: 0 }, key)
          setBonk({ id: eventId.current, dx: d.col, dy: d.row })
          audio.bonk()
          return
        }
        audio.tick()
        setState({ ...s, at: to })
        return
      }
      if (key !== 'enter') return
      press(key)
      eventId.current += 1
      const index = s.at.row * cols + s.at.col
      if (index === s.target) {
        setReaction({ id: eventId.current, index, kind: 'yes' })
        const all = Array.from({ length: count }, (_, i) => i).filter((i) => i !== index)
        setState({ ...s, target: pickOther(all, s.target), prompt: s.prompt + 1 })
        const box = cellEls.current[index]?.getBoundingClientRect()
        onSuccess(box && { x: box.left + box.width / 2, y: box.top + box.height / 2 }, ['you-picked-the', wordKey(pictures[index].word)])
        return
      }
      setReaction({ id: eventId.current, index, kind: 'no' })
      setWrong((n) => n + 1)
      const line: PromptKey[] = ['thats-the', wordKey(pictures[index].word), 'find-the', wordKey(pictures[s.target].word)]
      if (level === 1) {
        audio.nope()
        voice.commentIfQuiet(line)
      } else onMiss(line)
    },
    [audio, cols, count, level, onMiss, onSuccess, pictures, press, rows],
  )
  useGameKeys(onKey, paused)

  const { at, target, prompt } = state
  const wanted = pictures[target]
  useInstruction(
    [...(prompt === 0 ? (['use-arrows-enter'] as const) : []), 'find-the', wordKey(wanted.word)],
    prompt,
    paused,
    ['thats-the', 'you-picked-the', ...pictures.map((p) => wordKey(p.word))],
  )
  const place = (c: Cell): CSSProperties => ({
    width: cell,
    height: cell,
    transform: `translate(${c.col * 100}%, ${c.row * 100}%)`,
  })

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center gap-[2.5vh] px-4 pt-3 pb-5"
      data-testid="arrow-pick"
      data-rows={rows}
      data-cols={cols}
      data-row={at.row}
      data-col={at.col}
      data-target-row={Math.floor(target / cols)}
      data-target-col={target % cols}
      data-wrong={wrong}
    >
      {/* what to find */}
      <div
        key={prompt}
        className="s4-pop-in flex shrink-0 items-center gap-4 rounded-3xl bg-(--surface)/90 py-2 pr-8 pl-3 shadow-xl ring-4 ring-(--accent)"
        data-testid="pick-prompt"
        data-prompt={wanted.id}
      >
        <div className="flex items-center justify-center rounded-2xl bg-white/90 p-2" style={{ width: 'min(13vh, 6.5rem)', height: 'min(13vh, 6.5rem)' }}>
          <PictureFill picture={wanted} />
        </div>
        <p className="text-[clamp(1.6rem,5vh,3rem)] font-extrabold text-(--text)">
          Find the <span className="text-(--accent)">{wanted.word}</span>!
        </p>
      </div>

      {/* the pictures, with the highlight box gliding over them */}
      <div className="relative shrink-0" style={{ width: `calc(${cell} * ${cols})`, height: `calc(${cell} * ${rows})` }} data-testid="pick-grid">
        {pictures.map((p, i) => {
          const c = { row: Math.floor(i / cols), col: i % cols }
          const r = reaction?.index === i ? reaction : null
          return (
            <div
              key={p.id}
              ref={(el) => {
                cellEls.current[i] = el
              }}
              className="absolute top-0 left-0"
              style={place(c)}
              data-testid="pick-item"
              data-id={p.id}
              data-row={c.row}
              data-col={c.col}
            >
              <div
                key={r?.id ?? 0}
                className={`absolute inset-[7%] flex items-center justify-center rounded-3xl bg-white/85 p-[10%] shadow-lg ${
                  r?.kind === 'yes' ? 's8-bounce' : r?.kind === 'no' ? 's8-no' : ''
                }`}
              >
                <PictureFill picture={p} />
              </div>
            </div>
          )
        })}
        <div className="s8-highlight pointer-events-none absolute top-0 left-0 z-10" style={place(at)} data-testid="pick-highlight">
          <div
            key={bonk?.id ?? 0}
            className={`h-full w-full ${bonk ? 's8-bonk' : ''}`}
            style={bonk ? ({ '--bx': `${bonk.dx * 8}%`, '--by': `${bonk.dy * 8}%` } as CSSProperties) : undefined}
          >
            <div className="h-full w-full rounded-[1.75rem] border-[6px] border-(--accent) shadow-[0_0_0_4px_rgba(255,255,255,0.85),0_0_28px_6px_var(--accent)]" />
          </div>
        </div>
      </div>

      <ArrowKeys pressed={pressed} enter unit="min(7vh, 4rem)" />
    </div>
  )
}

/** A picture stretched to fill its box. */
function PictureFill({ picture }: { picture: Picture }) {
  const theme = useTheme()
  const { Art } = picture
  return (
    <div className="h-full w-full *:h-full *:w-full [&_svg]:h-full [&_svg]:w-full">
      <Art theme={theme} size={100} />
    </div>
  )
}
