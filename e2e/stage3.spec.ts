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

interface Point {
  x: number
  y: number
}

async function center(loc: Locator): Promise<Point> {
  const box = await loc.boundingBox()
  if (!box) throw new Error('element has no box')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

async function dragFromTo(page: Page, from: Point, to: Point) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 12 })
  await page.mouse.up()
}

// --- Feed the Monster ---

const progress = (page: Page) => page.getByTestId('progress')
const readyFood = (page: Page) => page.locator('[data-testid="food"][data-phase="ready"]')

/** Drags the first food into the monster's mouth. */
async function feed(page: Page) {
  await expect(page.locator('[data-testid="food"][data-phase="eaten"]')).toHaveCount(0)
  const food = readyFood(page).first()
  await dragFromTo(page, await center(food), await center(page.getByTestId('mouth-zone')))
}

async function feedTimes(page: Page, n: number, startAt: number) {
  for (let i = 1; i <= n; i++) {
    await feed(page)
    await expect(progress(page)).toHaveAttribute('data-total', String(startAt + i))
    await continueIfBreak(page)
  }
}

test.describe('Feed the Monster', () => {
  test('opens from its home card with one food and the monster', async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto('/')
    await openCard(page, 'monster')
    await expect(page.getByTestId('monster-game')).toBeVisible()
    await expect(page.getByTestId('monster')).toBeVisible()
    await expect(page.getByTestId('mouth-zone')).toBeVisible()
    await expect(page.getByTestId('food')).toHaveCount(1)
    await expect(page.getByTestId('trash')).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('dragging food onto the mouth scores', async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto('/')
    await openCard(page, 'monster')
    await expect(page.getByTestId('game-title')).toHaveText('Feed the Bear')
    await feed(page)
    await expect(progress(page)).toHaveAttribute('data-total', '1')
    await expect(page.getByTestId('feedback')).toHaveCount(0) // sparks and a chime, no praise
    // Sparks burst at the mouth (64% of the way down the animal).
    const burst = (await page.getByTestId('success-burst').boundingBox())!
    const animal = (await page.getByTestId('monster').boundingBox())!
    expect(Math.abs(burst.x - (animal.x + animal.width * 0.5))).toBeLessThan(20)
    expect(Math.abs(burst.y - (animal.y + animal.height * 0.64))).toBeLessThan(20)
    // A fresh food takes its place.
    await expect(readyFood(page)).toHaveCount(1)
    expect(errors).toEqual([])
  })

  test('food dropped elsewhere glides home with no score and no miss', async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto('/')
    await openCard(page, 'monster')
    const food = readyFood(page).first()
    const home = await center(food)
    await dragFromTo(page, home, { x: home.x + 260, y: home.y - 160 })
    await expect
      .poll(async () => {
        const now = await center(food)
        return Math.hypot(now.x - home.x, now.y - home.y)
      })
      .toBeLessThan(2)
    await expect(progress(page)).toHaveAttribute('data-total', '0')
    await expect(page.getByTestId('feedback')).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('level 1 feeds anywhere on the monster; 10 feeds reach level 2 with two foods and a mouth-sized zone', async ({ page }) => {
    test.setTimeout(60_000)
    const errors = watchErrors(page)
    await page.goto('/')
    await openCard(page, 'monster')
    // Level 1: the drop zone covers the whole monster, so a drop on its forehead counts.
    const monster = (await page.getByTestId('monster').boundingBox())!
    const r1 = Number(await page.getByTestId('mouth-zone').getAttribute('data-radius'))
    expect(r1 * 2).toBeGreaterThan(monster.width * 0.85)
    await dragFromTo(page, await center(readyFood(page).first()), { x: monster.x + monster.width / 2, y: monster.y + monster.height * 0.3 })
    await expect(progress(page)).toHaveAttribute('data-total', '1')
    await feedTimes(page, 9, 1)
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
    await expect(page.getByTestId('food')).toHaveCount(2)
    expect(Number(await page.getByTestId('mouth-zone').getAttribute('data-radius'))).toBeLessThan(r1 * 0.7)
    expect(errors).toEqual([])
  })

  test('level 3 has a trash can, and food dropped in it is a miss', async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto('/')
    await openCard(page, 'monster')
    test.setTimeout(90_000)
    await feedTimes(page, 20, 0)
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '3')
    await expect(page.getByTestId('food')).toHaveCount(3)
    await expect(page.getByTestId('trash')).toBeVisible()

    await expect(page.locator('[data-testid="food"][data-phase="eaten"]')).toHaveCount(0)
    const food = readyFood(page).first()
    const home = await center(food)
    await dragFromTo(page, home, await center(page.getByTestId('trash')))
    await expect(page.getByTestId('feedback')).toHaveText("That's the trash can. The bear is over here.")
    await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage')
    await expect(progress(page)).toHaveAttribute('data-total', '20')
    // The food comes back home.
    await expect
      .poll(async () => {
        const now = await center(food)
        return Math.hypot(now.x - home.x, now.y - home.y)
      })
      .toBeLessThan(2)
    expect(errors).toEqual([])
  })
})

// --- Catch the Bee ---

/** Center of a visible, catchable bee inside the garden viewport, or null. */
async function visibleBee(page: Page, minGardenY = -Infinity): Promise<Point | null> {
  const view = await page.getByTestId('garden-scroll').boundingBox()
  if (!view) return null
  const bees = await page.locator('[data-testid="bee"][data-hidden="false"]').evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect()
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, gardenY: Number(el.getAttribute('data-garden-y')) }
    }),
  )
  const bee = bees.find((b) => b.y > view.y + 20 && b.y < view.y + view.height - 20 && b.gardenY > minGardenY)
  return bee ? { x: bee.x, y: bee.y } : null
}

/** Clicks a bee in view; retries if it slipped away, until the score goes up. */
async function catchBee(page: Page, expected: number, minGardenY = -Infinity) {
  await expect(async () => {
    const p = await visibleBee(page, minGardenY)
    expect(p).not.toBeNull()
    await page.mouse.click(p!.x, p!.y)
    await expect(progress(page)).toHaveAttribute('data-total', String(expected), { timeout: 500 })
  }).toPass({ timeout: 10_000 })
  await continueIfBreak(page)
}

async function catchTimes(page: Page, n: number, startAt: number) {
  for (let i = 1; i <= n; i++) await catchBee(page, startAt + i)
}

test.describe('Catch the Bee', () => {
  test('opens from its home card with bees in a garden', async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto('/')
    await openCard(page, 'bee')
    await expect(page.getByTestId('garden')).toBeVisible()
    await expect(page.getByTestId('bee').first()).toBeVisible()
    expect(await page.getByTestId('flower').count()).toBeGreaterThan(5)
    // Level 1 fits without scrolling.
    const fits = await page
      .getByTestId('garden-scroll')
      .evaluate((el) => el.scrollHeight <= el.clientHeight + 1)
    expect(fits).toBe(true)
    expect(errors).toEqual([])
  })

  test('clicking a bee scores; clicking empty garden does nothing', async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto('/')
    await openCard(page, 'bee')
    await expect(page.getByTestId('bee').first()).toBeVisible()

    const garden = await page.getByTestId('garden-scroll').boundingBox()
    await page.mouse.click(garden!.x + 6, garden!.y + garden!.height - 6)
    await expect(progress(page)).toHaveAttribute('data-total', '0')
    await expect(page.getByTestId('feedback')).toHaveCount(0)

    await catchBee(page, 1)
    await expect(page.getByTestId('poof')).toHaveCount(1)
    expect(errors).toEqual([])
  })

  test('10 catches reach level 2, where the garden scrolls to more bees', async ({ page }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)
    await page.goto('/')
    await openCard(page, 'bee')
    await catchTimes(page, 10, 0)
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')

    const scroller = page.getByTestId('garden-scroll')
    const viewH = await scroller.evaluate((el) => el.clientHeight)
    await expect.poll(() => scroller.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)

    // A bee waits below the fold, and a hint says so.
    await expect
      .poll(() =>
        page
          .getByTestId('bee')
          .evaluateAll((bees, h) => bees.filter((b) => Number(b.getAttribute('data-garden-y')) > h).length, viewH),
      )
      .toBeGreaterThan(0)
    await expect(page.getByTestId('scroll-hint')).toHaveAttribute('data-direction', 'down')

    // Scroll down with the mouse wheel and catch a bee from the lower garden.
    const box = await scroller.boundingBox()
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
    await page.mouse.wheel(0, viewH)
    await expect.poll(() => scroller.evaluate((el) => el.scrollTop)).toBeGreaterThan(viewH * 0.5)
    await catchBee(page, 11, viewH * 0.9)
    expect(errors).toEqual([])
  })

  test('level 3: a three-screen garden where bees duck into flowers', async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto('/')
    await openCard(page, 'bee')
    test.setTimeout(150_000)
    await catchTimes(page, 20, 0)
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '3')

    const scroller = page.getByTestId('garden-scroll')
    await expect.poll(() => scroller.evaluate((el) => el.scrollHeight / el.clientHeight)).toBeGreaterThan(2.5)
    await expect(page.locator('[data-testid="bee"][data-hidden="true"]').first()).toBeAttached({ timeout: 15_000 })
    expect(errors).toEqual([])
  })
})
