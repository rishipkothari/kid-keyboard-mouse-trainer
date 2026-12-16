import { expect, test, type Page } from '@playwright/test'
import { continueIfBreak, openCard } from './levels.js'

// Stage 2: Touch the Firefly, Follow the Firefly, Pop the Balloon, Wake the Animal,
// plus the shell's level-up and counter flow (played through Pop the Balloon).

/** Collect console errors and page crashes; each test asserts there are none. */
function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

async function openGame(page: Page, id: 'touch' | 'firefly' | 'balloon' | 'animal') {
  await page.goto('/')
  await openCard(page, id)
  await expect(page.getByTestId(`${id}-game`)).toBeVisible()
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '1')
}

// --- Touch the Firefly (still) and Follow the Firefly (moving) ---

/** Keep the mouse on the friend's center (following it if it moves) until the score reaches `expected`. */
async function holdOnFirefly(page: Page, expected: number) {
  const progress = page.getByTestId('progress')
  const deadline = Date.now() + 15_000
  while ((await progress.getAttribute('data-total')) !== String(expected)) {
    expect(Date.now()).toBeLessThan(deadline)
    const box = await page.getByTestId('firefly').boundingBox()
    if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.waitForTimeout(30)
  }
  await continueIfBreak(page)
}

for (const id of ['touch', 'firefly'] as const) {
  test(`${id}: holding the mouse on it scores, and 10 catches reach level 2`, async ({ page }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)
    await openGame(page, id)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')
    const anchor = page.getByTestId('firefly-anchor')
    const startRadius = Number(await anchor.getAttribute('data-radius'))

    await holdOnFirefly(page, 1)
    await expect(page.getByTestId('firefly')).toHaveAttribute('data-caught', '1')
    await expect(page.getByTestId('success-burst')).toHaveCount(1) // sparks where it was caught
    for (let n = 2; n <= 10; n++) await holdOnFirefly(page, n)
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
    await expect(page.getByTestId('progress')).toHaveAttribute('data-progress', '0')
    // Level 2 shrinks the catch circle.
    expect(Number(await anchor.getAttribute('data-radius'))).toBeLessThan(startRadius)

    await holdOnFirefly(page, 11)
    expect(errors).toEqual([])
  })

  test(`${id}: brushing past it does not score`, async ({ page }) => {
    await openGame(page, id)
    await expect(page.getByTestId('firefly-anchor')).toHaveAttribute('data-x', /\d+/)
    const main = (await page.locator('main').boundingBox())!
    // Brush the mouse over the friend's center for a moment (shorter than the hold), then away.
    for (let i = 0; i < 3; i++) {
      const box = (await page.getByTestId('firefly').boundingBox())!
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.waitForTimeout(150)
      await page.mouse.move(main.x + 5, main.y + main.height - 5)
      await page.waitForTimeout(300)
    }
    await page.mouse.move(main.x + 5, main.y + main.height - 5)
    await page.waitForTimeout(400)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')
  })
}

test('touch: the friend sits still until caught', async ({ page }) => {
  await openGame(page, 'touch')
  const anchor = page.getByTestId('firefly-anchor')
  await expect(anchor).toHaveAttribute('data-x', /\d+/)
  const before = [await anchor.getAttribute('data-x'), await anchor.getAttribute('data-y')]
  await page.waitForTimeout(800)
  expect([await anchor.getAttribute('data-x'), await anchor.getAttribute('data-y')]).toEqual(before)
})

test('firefly: the friend keeps moving', async ({ page }) => {
  await openGame(page, 'firefly')
  const anchor = page.getByTestId('firefly-anchor')
  await expect(anchor).toHaveAttribute('data-x', /\d+/)
  const before = [await anchor.getAttribute('data-x'), await anchor.getAttribute('data-y')]
  await page.waitForTimeout(800)
  expect([await anchor.getAttribute('data-x'), await anchor.getAttribute('data-y')]).not.toEqual(before)
})

// --- Pop the Balloon ---

/** Click a balloon that is fully on screen until the score reaches `expected`. */
async function popBalloon(page: Page, expected: number, autoContinue = true) {
  const progress = page.getByTestId('progress')
  await expect(async () => {
    const main = (await page.locator('main').boundingBox())!
    const centers = await page.getByTestId('balloon').evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect()
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
      }),
    )
    const onScreen = centers.filter((c) => c.y > main.y + 60 && c.y < main.y + main.height - 40)
    expect(onScreen.length).toBeGreaterThan(0)
    await page.mouse.click(onScreen[0].x, onScreen[0].y)
    await expect(progress).toHaveAttribute('data-total', String(expected), { timeout: 300 })
  }).toPass({ timeout: 15_000, intervals: [100] })
  if (autoContinue) await continueIfBreak(page)
}

test('balloon: clicking pops it, clicking the sky does nothing, 10 pops reach level 2', async ({ page }) => {
  test.setTimeout(90_000)
  const errors = watchErrors(page)
  await openGame(page, 'balloon')

  // Empty sky: no score and no miss.
  const main = (await page.locator('main').boundingBox())!
  await page.mouse.click(main.x + 10, main.y + 70)
  await expect(page.getByTestId('feedback')).toHaveCount(0)

  await popBalloon(page, 1)
  await expect(page.getByTestId('burst').first()).toBeAttached()
  for (let n = 2; n <= 10; n++) await popBalloon(page, n)
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')

  // Level 2 sends two balloons up at once.
  await expect(page.getByTestId('balloon')).toHaveCount(2, { timeout: 8000 })
  expect(errors).toEqual([])
})

test('balloon: one that floats away counts as a miss', async ({ page }) => {
  test.setTimeout(45_000)
  await openGame(page, 'balloon')
  await expect(page.getByTestId('balloon')).toHaveCount(1)
  await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage', { timeout: 20_000 })
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')
})

test('shell via balloons: counter fills with balloons, level-up empties it, a miss changes nothing', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await openGame(page, 'balloon')
  const counter = page.getByTestId('progress')
  const level = page.getByTestId('level-badge')
  const filled = page.locator('[data-testid="counter-slot"][data-filled="true"]')

  // Ten balloon shadows, no number on screen.
  await expect(page.getByTestId('counter-slot')).toHaveCount(10)
  await expect(filled).toHaveCount(0)
  for (let n = 1; n <= 4; n++) await popBalloon(page, n)
  await expect(filled).toHaveCount(4)

  // Let a balloon get away: a gentle miss, and the counter and level stay.
  await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage', { timeout: 20_000 })
  await expect(counter).toHaveAttribute('data-progress', '4')

  // The 10th pop ends level 1 with a break: the counter stays full until the child presses the arrow.
  for (let n = 5; n <= 9; n++) await popBalloon(page, n)
  await popBalloon(page, 10, false)
  await expect(page.getByTestId('level-break')).toHaveAttribute('data-level', '1')
  await expect(filled).toHaveCount(10)
  await expect(page.getByTestId('break-home')).toBeVisible()
  await page.getByTestId('break-next').click({ force: true })
  await expect(page.getByTestId('level-break')).toHaveCount(0)
  await expect(page.getByTestId('level-up')).toHaveText('Level 2!')
  await expect(level).toHaveAttribute('data-level', '2')
  await expect(counter).toHaveAttribute('data-progress', '0')
  await expect(filled).toHaveCount(0)
  await expect(page.getByTestId('celebration')).toHaveCount(0)

  await popBalloon(page, 11)
  await expect(filled).toHaveCount(1)
  expect(errors).toEqual([])
})

// --- Wake the Animal ---

const sleeping = (page: Page) => page.locator('[data-testid="animal"][data-awake="false"]')

async function wakeOne(page: Page, expected: number) {
  await sleeping(page).first().dblclick()
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(expected))
  await continueIfBreak(page)
}

test('animal: a single click wiggles (a miss), a double-click wakes, 10 wakes reach level 2', async ({ page }) => {
  test.setTimeout(90_000)
  const errors = watchErrors(page)
  await openGame(page, 'animal')
  const animal = page.getByTestId('animal')
  await expect(animal).toHaveCount(1)
  await expect(page.getByTestId('animal-timer')).toHaveCount(0) // no timer at level 1

  // Single click: a wiggle and a gentle miss, but no wake.
  await animal.click()
  await expect(animal).toHaveAttribute('data-wiggles', '1')
  await expect(animal).toHaveAttribute('data-awake', 'false')
  await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage')
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')

  // Double-click: awake, and no wiggle-miss afterwards.
  await animal.dblclick()
  await expect(animal).toHaveAttribute('data-awake', 'true')
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')
  // Sparks burst on the woken animal.
  const burst = (await page.getByTestId('success-burst').boundingBox())!
  const woke = (await animal.boundingBox())!
  expect(Math.abs(burst.x - (woke.x + woke.width / 2))).toBeLessThan(30)
  expect(Math.abs(burst.y - (woke.y + woke.height / 2))).toBeLessThan(30)
  await page.waitForTimeout(500)
  await expect(animal).toHaveAttribute('data-wiggles', '0')

  // A fresh sleepy animal arrives; nine more wakes reach level 2.
  for (let n = 2; n <= 10; n++) await wakeOne(page, n)
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')

  // Level 2: two animals, a soft timer, and a hint on a single click.
  await expect(sleeping(page)).toHaveCount(2)
  await expect(page.getByTestId('animal-timer')).toBeVisible()
  await sleeping(page).first().click()
  await expect(page.getByTestId('feedback')).toHaveText('Try double clicking!')
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '10')
  await wakeOne(page, 11)
  await wakeOne(page, 12)
  expect(errors).toEqual([])
})
