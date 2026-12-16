// === STAGE 8: grid helpers for the arrow-key games ===
// Plain functions: moving on a grid, and placing Arrow Path's treat and obstacles.

export interface Cell {
  row: number
  col: number
}

export type Arrow = 'arrowup' | 'arrowdown' | 'arrowleft' | 'arrowright'

export const ARROWS: readonly Arrow[] = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']

export function isArrow(key: string): key is Arrow {
  return (ARROWS as readonly string[]).includes(key)
}

const STEP: Record<Arrow, Cell> = {
  arrowup: { row: -1, col: 0 },
  arrowdown: { row: 1, col: 0 },
  arrowleft: { row: 0, col: -1 },
  arrowright: { row: 0, col: 1 },
}

/** One step in a direction (may land off the board). */
export function step(from: Cell, dir: Arrow): Cell {
  return { row: from.row + STEP[dir].row, col: from.col + STEP[dir].col }
}

export function inBounds(c: Cell, rows: number, cols: number): boolean {
  return c.row >= 0 && c.row < rows && c.col >= 0 && c.col < cols
}

export function same(a: Cell, b: Cell): boolean {
  return a.row === b.row && a.col === b.col
}

const has = (list: readonly Cell[], c: Cell) => list.some((x) => same(x, c))

/** The arrow that points from `from` toward `to` along a straight line, or null if not in line. */
export function arrowToward(from: Cell, to: Cell): Arrow | null {
  if (from.row === to.row && from.col !== to.col) return to.col > from.col ? 'arrowright' : 'arrowleft'
  if (from.col === to.col && from.row !== to.row) return to.row > from.row ? 'arrowdown' : 'arrowup'
  return null
}

/** Shortest number of steps from `from` to `to` around `blocked`, or Infinity if there is no way. */
export function distance(from: Cell, to: Cell, size: number, blocked: readonly Cell[]): number {
  const seen = new Set([`${from.row},${from.col}`])
  let frontier = [from]
  for (let d = 0; frontier.length; d++) {
    const next: Cell[] = []
    for (const c of frontier) {
      if (same(c, to)) return d
      for (const dir of ARROWS) {
        const n = step(c, dir)
        const k = `${n.row},${n.col}`
        if (!inBounds(n, size, size) || has(blocked, n) || seen.has(k)) continue
        seen.add(k)
        next.push(n)
      }
    }
    frontier = next
  }
  return Infinity
}

function randomInt(n: number): number {
  return Math.floor(Math.random() * n)
}

function allCells(size: number): Cell[] {
  return Array.from({ length: size * size }, (_, i) => ({ row: Math.floor(i / size), col: i % size }))
}

export interface Puzzle {
  treat: Cell
  obstacles: Cell[]
}

/**
 * Where the next treat goes, from the critter's cell.
 * Level 1: in a straight line (one arrow to press). Level 2: round a corner (two arrows).
 * Level 3: round a corner with a couple of obstacles inside the way, always reachable.
 */
export function makePuzzle(level: number, size: number, critter: Cell): Puzzle {
  const cells = allCells(size).filter((c) => !same(c, critter))
  if (level === 1) {
    const line = cells.filter((c) => c.row === critter.row || c.col === critter.col)
    return { treat: line[randomInt(line.length)], obstacles: [] }
  }
  const corner = cells.filter((c) => c.row !== critter.row && c.col !== critter.col)
  if (level === 2) return { treat: corner[randomInt(corner.length)], obstacles: [] }

  const far = corner.filter((c) => Math.abs(c.row - critter.row) + Math.abs(c.col - critter.col) >= 3)
  for (let tries = 0; tries < 300; tries++) {
    const treat = far[randomInt(far.length)]
    const free = cells.filter((c) => !same(c, treat))
    const obstacles: Cell[] = []
    while (obstacles.length < 3) {
      const c = free[randomInt(free.length)]
      if (!has(obstacles, c)) obstacles.push(c)
    }
    const inside = (c: Cell) =>
      c.row >= Math.min(critter.row, treat.row) &&
      c.row <= Math.max(critter.row, treat.row) &&
      c.col >= Math.min(critter.col, treat.col) &&
      c.col <= Math.max(critter.col, treat.col)
    if (!obstacles.some(inside)) continue
    const d = distance(critter, treat, size, obstacles)
    // Reachable, and not a long maze: at most a short detour.
    if (d <= Math.abs(critter.row - treat.row) + Math.abs(critter.col - treat.col) + 2) return { treat, obstacles }
  }
  return { treat: far[0] ?? corner[0], obstacles: [] }
}
