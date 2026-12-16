import { expect, test, type Page } from '@playwright/test'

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

/** Climbs from the ground to the top with wheel-down notches. */
async function climbToTop(page: Page) {
  await expect(game(page)).toHaveAttribute('data-phase', 'climb')
  await expect(game(page)).toHaveAttribute('data-rung', '0')
  const rungs = Number(await game(page).getAttribute('data-rungs'))
  for (let i = 1; i <= rungs; i++) await notch(page, 100, i)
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

  test('the wheel moves the climber up and the scene follows, without scrolling the page', async ({ page }) => {
    const errors = watchErrors(page)
    await openClimb(page)
    const climber = page.getByTestId('climber')
    const startY = (await climber.boundingBox())!.y
    await notch(page, 100, 1)
    await notch(page, 100, 2)
    await expect(page.getByTestId('scroll-hint')).toHaveCount(0)
    // Higher on the ladder means the climber moved up the screen, or the world moved down under it.
    await expect.poll(async () => (await climber.boundingBox())!.y).toBeLessThan(startY - 40)
    expect(await page.evaluate('window.scrollY')).toBe(0)
    expect(errors).toEqual([])
  })

  test('at level 1, rolling the wheel up climbs too', async ({ page }) => {
    await openClimb(page)
    await notch(page, -100, 1)
    await notch(page, -100, 2)
    await notch(page, 100, 3)
    expect(await rung(page)).toBe(3)
  })

  test('small trackpad deltas add up to a rung, and a big flick only moves a little', async ({ page }) => {
    await openClimb(page)
    for (let i = 0; i < 3; i++) await page.mouse.wheel(0, 15)
    await page.waitForTimeout(200)
    expect(await rung(page)).toBe(0)
    await page.mouse.wheel(0, 20)
    await expect(game(page)).toHaveAttribute('data-rung', '1')
    // One huge event is still just one rung.
    await page.mouse.wheel(0, 5000)
    await expect(game(page)).toHaveAttribute('data-rung', '2')
    await page.waitForTimeout(300)
    expect(await rung(page)).toBe(2)
  })

  test('reaching the top scores one and starts a fresh climb', async ({ page }) => {
    const errors = watchErrors(page)
    await openClimb(page)
    await expect(progress(page)).toHaveAttribute('data-progress', '0')
    await climbToTop(page)
    await expect(progress(page)).toHaveAttribute('data-progress', '1')
    await expect(progress(page)).toContainText('1 / 10')
    await expect(page.getByTestId('climb-sparkles')).toBeAttached()
    // Slides back down for the next climb.
    await expect(game(page)).toHaveAttribute('data-phase', 'climb', { timeout: 5000 })
    await expect(game(page)).toHaveAttribute('data-rung', '0')
    expect(errors).toEqual([])
  })

  test('level 2: a taller ladder, where rolling the wheel away slips down', async ({ page }) => {
    test.setTimeout(120_000)
    const errors = watchErrors(page)
    await openClimb(page)
    for (let i = 0; i < 10; i++) await climbToTop(page)
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
    await expect(game(page)).toHaveAttribute('data-phase', 'climb', { timeout: 5000 })
    await expect(game(page)).toHaveAttribute('data-rungs', '10')

    await notch(page, 100, 1)
    await notch(page, 100, 2)
    await notch(page, -100, 1)
    await expect(page.getByTestId('feedback')).toHaveText('Roll the wheel toward you!')
    await expect(page.getByTestId('scroll-hint')).toBeVisible()
    await notch(page, 100, 2)
    expect(errors).toEqual([])
  })
})
