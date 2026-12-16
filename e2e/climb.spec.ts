import { expect, test, type Page } from '@playwright/test'
import { continueIfBreak } from './levels.js'

/** Collect console errors and page crashes; each test asserts there are none. */
function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

const game = (page: Page) => page.getByTestId('climb-game')
const progress = (page: Page) => page.getByTestId('progress')

async function openClimb(page: Page, theme: 'forest' | 'space' | 'farm' = 'forest') {
  await page.goto('/')
  await page.getByTestId(`theme-${theme}`).click()
  await page.getByTestId('card-climb').click()
  await expect(game(page)).toBeVisible()
  const box = await game(page).boundingBox()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
}

const rung = async (page: Page) => Number(await game(page).getAttribute('data-rung'))

/** One wheel notch, then wait for the climber to take its step. */
async function notch(page: Page, dy: number, expectRung: number) {
  await page.mouse.wheel(0, dy)
  await expect(game(page)).toHaveAttribute('data-rung', String(expectRung))
}

/** Scroll up = climb up. */
const UP = -100
const DOWN = 100

/** One rep: scroll up to the top, take the snack, scroll back down to the ground. */
async function roundTrip(page: Page) {
  await expect(game(page)).toHaveAttribute('data-phase', 'up')
  await expect(game(page)).toHaveAttribute('data-rung', '0')
  const rungs = Number(await game(page).getAttribute('data-rungs'))
  for (let i = 1; i <= rungs; i++) await notch(page, UP, i)
  await expect(game(page)).toHaveAttribute('data-phase', 'grab')
  await expect(game(page)).toHaveAttribute('data-phase', 'down')
  for (let i = rungs - 1; i >= 0; i--) await notch(page, DOWN, i)
  await expect(game(page)).toHaveAttribute('data-phase', 'cheer')
}

test.describe('Climb', () => {
  test('opens from its home card, with the climber at the bottom and the wheel hint showing', async ({ page }) => {
    const errors = watchErrors(page)
    await openClimb(page)
    await expect(page.getByTestId('game-title')).toHaveText('Climb the Tree')
    await expect(game(page)).toHaveAttribute('data-rung', '0')
    await expect(game(page)).toHaveAttribute('data-rungs', '6')
    await expect(page.getByTestId('climber')).toBeVisible()
    await expect(page.getByTestId('climb-friend')).toBeAttached()
    await expect(page.getByTestId('scroll-hint')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('themes give the game their own titles', async ({ page }) => {
    await openClimb(page, 'space')
    await expect(page.getByTestId('game-title')).toHaveText('Climb to the Rocket')
    await page.getByTestId('back-button').click()
    await page.getByTestId('theme-farm').click()
    await page.getByTestId('card-climb').click()
    await expect(page.getByTestId('game-title')).toHaveText('Climb the Barn')
  })

  test('scrolling up climbs up and the scene follows, without scrolling the page', async ({ page }) => {
    const errors = watchErrors(page)
    await openClimb(page)
    const climber = page.getByTestId('climber')
    const startY = (await climber.boundingBox())!.y
    await notch(page, UP, 1)
    await notch(page, UP, 2)
    await expect(page.getByTestId('scroll-hint')).toHaveCount(0)
    // Higher on the ladder means the climber moved up the screen, or the world moved down under it.
    await expect.poll(async () => (await climber.boundingBox())!.y).toBeLessThan(startY - 40)
    expect(await page.evaluate('window.scrollY')).toBe(0)
    expect(errors).toEqual([])
  })

  test('scrolling down climbs down, never below the ground; there are no misses', async ({ page }) => {
    await openClimb(page)
    await page.mouse.wheel(0, DOWN)
    await page.waitForTimeout(300)
    expect(await rung(page)).toBe(0)
    await notch(page, UP, 1)
    await notch(page, UP, 2)
    await notch(page, DOWN, 1)
    await notch(page, UP, 2)
    await expect(page.getByTestId('feedback')).toHaveCount(0)
  })

  test('small trackpad deltas add up to a rung, and a big flick only moves a little', async ({ page }) => {
    await openClimb(page)
    for (let i = 0; i < 3; i++) await page.mouse.wheel(0, -15)
    await page.waitForTimeout(200)
    expect(await rung(page)).toBe(0)
    await page.mouse.wheel(0, -20)
    await expect(game(page)).toHaveAttribute('data-rung', '1')
    // One huge event is still just one rung.
    await page.mouse.wheel(0, -5000)
    await expect(game(page)).toHaveAttribute('data-rung', '2')
    await page.waitForTimeout(300)
    expect(await rung(page)).toBe(2)
  })

  test('one rep is a round trip: up for the snack, then back down with it', async ({ page }) => {
    const errors = watchErrors(page)
    await openClimb(page)
    await expect(progress(page)).toHaveAttribute('data-progress', '0')
    await expect(page.getByTestId('climb-snack')).toBeAttached()
    const rungs = Number(await game(page).getAttribute('data-rungs'))
    for (let i = 1; i <= rungs; i++) await notch(page, UP, i)
    // At the top the climber takes the snack, but nothing scores yet.
    await expect(game(page)).toHaveAttribute('data-phase', 'down')
    await expect(page.getByTestId('climb-snack-carried')).toBeAttached()
    await expect(page.getByTestId('climb-snack')).toHaveCount(0)
    await expect(progress(page)).toHaveAttribute('data-progress', '0')
    await page.waitForTimeout(3200)
    await expect(page.getByTestId('scroll-hint')).toBeVisible()
    await expect(game(page)).toHaveAttribute('data-hint-direction', 'down')
    // Scrolling up can't go past the top.
    await page.mouse.wheel(0, UP)
    await page.waitForTimeout(300)
    expect(await rung(page)).toBe(rungs)
    for (let i = rungs - 1; i >= 0; i--) await notch(page, DOWN, i)
    await expect(progress(page)).toHaveAttribute('data-progress', '1')
    await expect(progress(page)).toContainText('1 / 10')
    await expect(page.getByTestId('climb-sparkles')).toBeAttached()
    // Then a fresh climb, with a new snack waiting at the top.
    await expect(game(page)).toHaveAttribute('data-phase', 'up', { timeout: 5000 })
    await expect(page.getByTestId('climb-snack')).toBeAttached()
    expect(errors).toEqual([])
  })

  test('level 2: a taller ladder after ten round trips', async ({ page }) => {
    test.setTimeout(150_000)
    const errors = watchErrors(page)
    await openClimb(page)
    for (let i = 0; i < 10; i++) await roundTrip(page)
    await expect(page.getByTestId('level-break')).toBeVisible()
    await continueIfBreak(page)
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
    await expect(game(page)).toHaveAttribute('data-phase', 'up', { timeout: 5000 })
    await expect(game(page)).toHaveAttribute('data-rungs', '10')
    await notch(page, UP, 1)
    expect(errors).toEqual([])
  })
})
