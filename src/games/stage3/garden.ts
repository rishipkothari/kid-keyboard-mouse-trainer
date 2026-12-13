// Garden layout for Catch the Bee: plain functions, no React.
// Rows of flowers fill a garden `screens` game-areas tall. Each flower's spot is seeded by its
// row and column, so growing the garden (level up) keeps the flowers already there in place.

export interface Flower {
  key: string
  row: number
  col: number
  /** Head center, where bees land (garden px) */
  x: number
  y: number
  size: number
  kind: number
}

export interface GardenLayout {
  width: number
  height: number
  rowHeight: number
  rows: number
  flowers: Flower[]
  byKey: Map<string, Flower>
}

/** Small deterministic hash → [0, 1). */
function seeded(a: number, b: number, salt: number): number {
  let x = (a * 374761393 + b * 668265263 + salt * 2147483647) | 0
  x = Math.imul(x ^ (x >>> 13), 1274126177)
  x ^= x >>> 16
  return (x >>> 0) / 4294967296
}

export function layoutGarden(width: number, viewHeight: number, screens: number): GardenLayout {
  const rowsPerScreen = Math.max(2, Math.round(viewHeight / 230))
  const rowHeight = viewHeight / rowsPerScreen
  const rows = rowsPerScreen * screens
  const cols = Math.max(3, Math.floor(width / 190))
  const colWidth = width / cols
  const size = Math.max(56, Math.min(110, rowHeight * 0.6, colWidth * 0.7))
  const flowers: Flower[] = []
  for (let row = 0; row < rows; row++) {
    // Alternate rows shift by half a column so the garden looks planted, not gridded.
    const shift = row % 2 === 1 ? colWidth / 2 : 0
    const colsHere = row % 2 === 1 ? cols - 1 : cols
    for (let col = 0; col < colsHere; col++) {
      const jx = (seeded(row, col, 1) - 0.5) * colWidth * 0.3
      const jy = (seeded(row, col, 2) - 0.5) * rowHeight * 0.2
      flowers.push({
        key: `${row}-${col}`,
        row,
        col,
        x: colWidth * (col + 0.5) + shift + jx,
        // Head sits a little above the row's middle so the stem fits below it.
        y: rowHeight * (row + 0.42) + jy,
        size,
        kind: Math.floor(seeded(row, col, 3) * 4),
      })
    }
  }
  return { width, height: viewHeight * screens, rowHeight, rows, flowers, byKey: new Map(flowers.map((f) => [f.key, f])) }
}

/** Flowers a bee can hop to from `from`: close by, in the same or a neighboring row. */
export function neighbors(layout: GardenLayout, from: Flower): Flower[] {
  const reach = Math.max(layout.rowHeight * 1.3, from.size * 2.4)
  return layout.flowers.filter(
    (f) => f !== from && Math.abs(f.row - from.row) <= 1 && Math.hypot(f.x - from.x, f.y - from.y) <= reach,
  )
}

export function nearestFlower(layout: GardenLayout, x: number, y: number): Flower | undefined {
  let best: Flower | undefined
  let bestD = Infinity
  for (const f of layout.flowers) {
    const d = Math.hypot(f.x - x, f.y - y)
    if (d < bestD) {
      bestD = d
      best = f
    }
  }
  return best
}

export function pickRandom<T>(list: readonly T[]): T | undefined {
  return list.length ? list[Math.floor(Math.random() * list.length)] : undefined
}
