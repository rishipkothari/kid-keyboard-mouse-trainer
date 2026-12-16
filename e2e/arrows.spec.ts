import { expect, test, type Locator, type Page } from '@playwright/test'
import { continueIfBreak, openCard } from './levels.js'

/** Collect console errors and page crashes; each test asserts there are none. */
function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

async function open(page: Page, id: 'arrows' | 'pick') {
  await page.goto('/')
  await openCard(page, id)
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '1')
  // Record whether arrow keys and Enter were kept from scrolling (checked after the event).
  // (A string, since the e2e files are type checked without the DOM library.)
  await page.evaluate(`
    window.notPrevented = []
    window.addEventListener('keydown', (e) => {
      // Checked once every listener has run, wherever the game's own listener is in the queue.
      setTimeout(() => {
        if (!e.defaultPrevented && (e.key.startsWith('Arrow') || e.key === 'Enter')) window.notPrevented.push(e.key)
      })
    })
  `)
}

async function expectNoScroll(page: Page) {
  expect(await page.evaluate('window.notPrevented')).toEqual([])
  expect(await page.evaluate('window.scrollY')).toBe(0)
}

async function num(el: Locator, attr: string): Promise<number> {
  return Number(await el.getAttribute(attr))
}

const DIRS: [string, number, number][] = [
  ['ArrowUp', -1, 0],
  ['ArrowDown', 1, 0],
  ['ArrowLeft', 0, -1],
  ['ArrowRight', 0, 1],
]

/** The arrow presses that walk from (r, c) to the target around the obstacles (breadth-first search). */
function solve(size: number, from: [number, number], to: [number, number], blocked: string[]): string[] {
  const seen = new Map<string, { prev: string; key: string } | null>([[from.join(','), null]])
  let frontier = [from]
  while (frontier.length) {
    const next: [number, number][] = []
    for (const [r, c] of frontier) {
      if (r === to[0] && c === to[1]) {
        const keys: string[] = []
        let k = `${r},${c}`
        for (let s = seen.get(k); s; s = seen.get(k)) {
          keys.unshift(s.key)
          k = s.prev
        }
        return keys
      }
      for (const [key, dr, dc] of DIRS) {
        const n: [number, number] = [r + dr, c + dc]
        const nk = n.join(',')
        if (n[0] < 0 || n[1] < 0 || n[0] >= size || n[1] >= size || blocked.includes(nk) || seen.has(nk)) continue
        seen.set(nk, { prev: `${r},${c}`, key })
        next.push(n)
      }
    }
    frontier = next
  }
  throw new Error('no path')
}

/** Hops the critter to the current treat; returns the presses used. */
async function fetchTreat(page: Page): Promise<string[]> {
  const game = page.getByTestId('arrow-path')
  const size = await num(game, 'data-size')
  const from: [number, number] = [await num(game, 'data-row'), await num(game, 'data-col')]
  const to: [number, number] = [await num(game, 'data-target-row'), await num(game, 'data-target-col')]
  const blocked = ((await game.getAttribute('data-obstacles')) ?? '').split(' ').filter(Boolean)
  const keys = solve(size, from, to, blocked)
  for (const key of keys) await page.keyboard.press(key)
  return keys
}

/** Moves the highlight to the asked-for picture and presses Enter. */
async function pickTarget(page: Page) {
  const game = page.getByTestId('arrow-pick')
  const tr = await num(game, 'data-target-row')
  const tc = await num(game, 'data-target-col')
  let r = await num(game, 'data-row')
  let c = await num(game, 'data-col')
  while (r !== tr) {
    await page.keyboard.press(r < tr ? 'ArrowDown' : 'ArrowUp')
    r += r < tr ? 1 : -1
    await expect(game).toHaveAttribute('data-row', String(r))
  }
  while (c !== tc) {
    await page.keyboard.press(c < tc ? 'ArrowRight' : 'ArrowLeft')
    c += c < tc ? 1 : -1
    await expect(game).toHaveAttribute('data-col', String(c))
  }
  await page.keyboard.press('Enter')
}

test.describe('Arrow Path', () => {
  test('arrows hop the critter, edges just bonk, the treat scores, and the hinted key glows', async ({ page }) => {
    const errors = watchErrors(page)
    await open(page, 'arrows')
    const game = page.getByTestId('arrow-path')
    await expect(game).toHaveAttribute('data-size', '3')
    await expect(page.getByTestId('game-title')).toHaveText('Bunny Path')

    // Level 1: the treat is in a straight line, and the key that points to it glows.
    const hint = (await game.getAttribute('data-hint'))!
    expect(hint).toMatch(/^arrow(up|down|left|right)$/)
    await expect(page.getByTestId(`arrow-key-${hint}`)).toHaveAttribute('data-glow', 'true')
    const row = await num(game, 'data-row')
    const tr = await num(game, 'data-target-row')
    const tc = await num(game, 'data-target-col')
    expect(row === tr || (await num(game, 'data-col')) === tc).toBe(true)

    // Walk to the top edge away from the treat where possible, then bump it: a bonk, never a miss.
    const away = hint === 'arrowup' ? 'ArrowDown' : 'ArrowUp'
    await page.keyboard.press(away)
    await expect(page.getByTestId(`arrow-key-${away.toLowerCase()}`)).toHaveAttribute('data-pressed', 'true')
    const moved = await num(game, 'data-row')
    expect(Math.abs(moved - row)).toBe(1)
    await page.keyboard.press(away)
    await expect(game).toHaveAttribute('data-bonks', '1')
    await expect(game).toHaveAttribute('data-row', String(moved))
    await expect(page.getByTestId('feedback')).toHaveCount(0)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')

    // Go get it.
    await fetchTreat(page)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')
    // The sparks burst where the critter ate the treat.
    const burst = page.getByTestId('success-burst').first()
    await expect(burst).toBeAttached()
    const at = (await burst.boundingBox())!
    const board = (await page.getByTestId('path-board').boundingBox())!
    expect(Math.abs(at.x - (board.x + ((tc + 0.5) * board.width) / 3))).toBeLessThan(5)
    expect(Math.abs(at.y - (board.y + ((tr + 0.5) * board.height) / 3))).toBeLessThan(5)
    await expect(game).toHaveAttribute('data-row', String(tr))
    await expect(game).toHaveAttribute('data-col', String(tc))
    // A new treat appears somewhere else.
    expect(`${await num(game, 'data-target-row')},${await num(game, 'data-target-col')}`).not.toBe(`${tr},${tc}`)
    await expectNoScroll(page)
    expect(errors).toEqual([])
  })

  test('10 treats reach the level break; level 2 is a bigger board round a corner; level 3 has obstacles', async ({ page }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)
    await open(page, 'arrows')
    const game = page.getByTestId('arrow-path')
    for (let i = 1; i <= 10; i++) {
      await fetchTreat(page)
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(i))
    }
    await expect(page.getByTestId('level-break')).toBeVisible()
    await continueIfBreak(page)
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
    await expect(game).toHaveAttribute('data-size', '4')
    for (let i = 11; i <= 20; i++) {
      // Level 2 always needs two directions.
      expect(await num(game, 'data-row')).not.toBe(await num(game, 'data-target-row'))
      expect(await num(game, 'data-col')).not.toBe(await num(game, 'data-target-col'))
      await fetchTreat(page)
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(i))
    }
    await continueIfBreak(page)
    await expect(game).toHaveAttribute('data-size', '5')
    const obstacles = ((await game.getAttribute('data-obstacles')) ?? '').split(' ').filter(Boolean)
    expect(obstacles.length).toBeGreaterThanOrEqual(2)
    await expect(page.getByTestId('obstacle')).toHaveCount(obstacles.length)
    await fetchTreat(page)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '21')
    await expectNoScroll(page)
    expect(errors).toEqual([])
  })
})

test.describe('Arrow Pick', () => {
  test('arrows move the highlight; Enter on the right picture scores; a wrong one at level 1 is not a miss', async ({ page }) => {
    const errors = watchErrors(page)
    await open(page, 'pick')
    const game = page.getByTestId('arrow-pick')
    await expect(game).toHaveAttribute('data-rows', '1')
    await expect(game).toHaveAttribute('data-cols', '3')
    await expect(page.getByTestId('pick-item')).toHaveCount(3)
    await expect(page.getByTestId('game-title')).toHaveText('Pick in the Forest')
    // The highlight starts in the middle, never on the asked-for picture.
    await expect(game).toHaveAttribute('data-col', '1')
    expect(await num(game, 'data-target-col')).not.toBe(1)

    // Up does nothing in a single row (a bonk), and the key lights up.
    await page.keyboard.press('ArrowUp')
    await expect(page.getByTestId('arrow-key-arrowup')).toHaveAttribute('data-pressed', 'true')
    await expect(game).toHaveAttribute('data-row', '0')

    // Enter on the wrong picture: it shakes its head, no miss.
    await page.keyboard.press('Enter')
    await expect(game).toHaveAttribute('data-wrong', '1')
    await expect(page.getByTestId('feedback')).toHaveCount(0)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')

    const prompt = (await page.getByTestId('pick-prompt').getAttribute('data-prompt'))!
    const tc = await num(game, 'data-target-col')
    await expect(page.locator(`[data-testid="pick-item"][data-col="${tc}"]`)).toHaveAttribute('data-id', prompt)
    await pickTarget(page)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')
    // The sparks burst on the chosen picture.
    const burst = page.getByTestId('success-burst').first()
    await expect(burst).toBeAttached()
    const at = (await burst.boundingBox())!
    const item = (await page.locator(`[data-testid="pick-item"][data-col="${tc}"]`).boundingBox())!
    expect(Math.abs(at.x - (item.x + item.width / 2))).toBeLessThan(5)
    expect(Math.abs(at.y - (item.y + item.height / 2))).toBeLessThan(5)
    await expect(page.getByTestId('pick-prompt')).not.toHaveAttribute('data-prompt', prompt)
    await expectNoScroll(page)
    expect(errors).toEqual([])
  })

  test('10 picks reach the level break; level 2 is a 2 x 3 grid where a wrong pick is a gentle miss', async ({ page }) => {
    test.setTimeout(60_000)
    const errors = watchErrors(page)
    await open(page, 'pick')
    const game = page.getByTestId('arrow-pick')
    for (let i = 1; i <= 10; i++) {
      await pickTarget(page)
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(i))
    }
    await expect(page.getByTestId('level-break')).toBeVisible()
    await continueIfBreak(page)
    await expect(game).toHaveAttribute('data-rows', '2')
    await expect(game).toHaveAttribute('data-cols', '3')
    await expect(page.getByTestId('pick-item')).toHaveCount(6)

    // Wrong pick at level 2: a gentle miss.
    await page.keyboard.press('Enter')
    await expect(game).toHaveAttribute('data-wrong', '1')
    await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage')
    await pickTarget(page)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '11')
    await expectNoScroll(page)
    expect(errors).toEqual([])
  })
})
