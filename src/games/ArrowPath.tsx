// === GAME: ARROW PATH ===
// Arrow keys, one cell at a time: hop the theme critter across a little board to its treat.
// Level 1: 3x3, the treat in a straight line (and its arrow key glows). Level 2: 4x4, round a corner.
// Level 3: 5x5, a couple of friendly obstacles to go around. Bumping an edge is just a tiny bonk, never a miss.
import { useCallback, useRef, useState, type CSSProperties } from 'react'
import { useAudio } from '../audio/useAudio'
import { SpriteFill } from './stage8/SpriteFill'
import { ArrowKeys, usePressedKey } from './stage8/ArrowKeys'
import { arrowToward, inBounds, isArrow, makePuzzle, same, step, type Cell, type Puzzle } from './stage8/grid'
import { useGameKeys, useTimeouts } from './stage4/keyboard'
import './stage8/stage8.css'
import type { GameProps } from './types'

const SIZES = { 1: 3, 2: 4, 3: 5 } as const
const EAT_MS = 500

interface Board {
  critter: Cell
  puzzle: Puzzle
  /** Bumps up with each new treat, so it pops in fresh */
  round: number
}

interface Action {
  kind: 'hop' | 'bonk'
  id: number
  dx: number
  dy: number
}

export function ArrowPath(props: GameProps) {
  // A fresh board for each level.
  return <PathBoard key={props.level} {...props} />
}

function PathBoard({ level, onSuccess, paused }: GameProps) {
  const size = SIZES[level]
  const audio = useAudio()
  const later = useTimeouts()
  const [board, setBoardState] = useState<Board>(() => {
    const critter = { row: Math.floor(size / 2), col: Math.floor(size / 2) }
    return { critter, puzzle: makePuzzle(level, size, critter), round: 0 }
  })
  // The latest board, for key presses that come before the next render.
  const boardRef = useRef(board)
  const setBoard = (b: Board) => {
    boardRef.current = b
    setBoardState(b)
  }
  const [action, setAction] = useState<Action | null>(null)
  const [eaten, setEaten] = useState<{ id: number; cell: Cell }[]>([])
  const [bonks, setBonks] = useState(0)
  const [pressed, press] = usePressedKey()
  const boardEl = useRef<HTMLDivElement>(null)
  const actionId = useRef(0)

  const onKey = useCallback(
    (key: string) => {
      if (!isArrow(key)) return
      press(key)
      const b = boardRef.current
      const to = step(b.critter, key)
      const d = step({ row: 0, col: 0 }, key)
      actionId.current += 1
      if (!inBounds(to, size, size) || b.puzzle.obstacles.some((o) => same(o, to))) {
        setAction({ kind: 'bonk', id: actionId.current, dx: d.col, dy: d.row })
        setBonks((n) => n + 1)
        audio.bonk()
        return
      }
      setAction({ kind: 'hop', id: actionId.current, dx: d.col, dy: d.row })
      audio.step()
      if (!same(to, b.puzzle.treat)) {
        setBoard({ ...b, critter: to })
        return
      }
      // Yum: the treat is eaten and a new one appears somewhere else.
      const eatId = actionId.current
      setEaten((list) => [...list, { id: eatId, cell: to }])
      later(() => setEaten((list) => list.filter((e) => e.id !== eatId)), EAT_MS)
      setBoard({ critter: to, puzzle: makePuzzle(level, size, to), round: b.round + 1 })
      const rect = boardEl.current?.getBoundingClientRect()
      onSuccess(rect && { x: rect.left + ((to.col + 0.5) * rect.width) / size, y: rect.top + ((to.row + 0.5) * rect.height) / size })
    },
    [audio, later, level, onSuccess, press, size],
  )
  useGameKeys(onKey, paused)

  const { critter, puzzle } = board
  const hint = level === 1 ? arrowToward(critter, puzzle.treat) : null
  const place = (c: Cell): CSSProperties => ({
    width: `${100 / size}%`,
    height: `${100 / size}%`,
    transform: `translate(${c.col * 100}%, ${c.row * 100}%)`,
  })
  const boardSize = 'min(calc(100vh - 21rem), 34rem, 92vw)'

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center gap-[3vh] px-4 pt-4 pb-6"
      data-testid="arrow-path"
      data-size={size}
      data-row={critter.row}
      data-col={critter.col}
      data-target-row={puzzle.treat.row}
      data-target-col={puzzle.treat.col}
      data-obstacles={puzzle.obstacles.map((o) => `${o.row},${o.col}`).join(' ')}
      data-hint={hint ?? undefined}
      data-bonks={bonks}
    >
      <div
        ref={boardEl}
        className="relative shrink-0 rounded-[2rem] bg-(--surface)/95 shadow-2xl ring-8 ring-(--surface)/50"
        style={{ width: boardSize, height: boardSize }}
        data-testid="path-board"
      >
        {/* the cells */}
        {Array.from({ length: size * size }, (_, i) => {
          const c = { row: Math.floor(i / size), col: i % size }
          return (
            <div key={i} className="absolute top-0 left-0" style={place(c)}>
              <div className={`absolute inset-[4%] rounded-2xl ${(c.row + c.col) % 2 ? 'bg-(--text)/10' : 'bg-(--text)/18'}`} />
            </div>
          )
        })}

        {/* friendly things in the way */}
        {puzzle.obstacles.map((o) => (
          <div key={`${board.round}-${o.row}-${o.col}`} className="absolute top-0 left-0" style={place(o)} data-testid="obstacle">
            <div className="s8-pop absolute inset-[8%]">
              <SpriteFill name="obstacle" />
            </div>
          </div>
        ))}

        {/* the treat, and any being eaten */}
        <div key={`treat-${board.round}`} className="absolute top-0 left-0" style={place(puzzle.treat)} data-testid="path-treat">
          <div className={`${board.round ? 's8-pop-late' : 's8-pop'} absolute inset-[13%]`}>
            <div className="s8-bob h-full w-full">
              <SpriteFill name="treat" />
            </div>
          </div>
        </div>
        {eaten.map((e) => (
          <div key={e.id} className="pointer-events-none absolute top-0 left-0 z-20" style={place(e.cell)}>
            <div className="s8-eat absolute inset-[22%]">
              <SpriteFill name="treat" />
            </div>
          </div>
        ))}

        {/* the critter */}
        <div className="s8-mover absolute top-0 left-0 z-10" style={place(critter)} data-testid="path-critter">
          <div
            key={action?.id ?? 0}
            className={`absolute inset-[8%] ${action?.kind === 'hop' ? 's8-hop' : action?.kind === 'bonk' ? 's8-bonk' : ''}`}
            style={action ? ({ '--bx': `${action.dx * 12}%`, '--by': `${action.dy * 12}%` } as CSSProperties) : undefined}
          >
            <SpriteFill name="critter" />
          </div>
        </div>
      </div>

      <ArrowKeys pressed={pressed} glow={hint} />
    </div>
  )
}
