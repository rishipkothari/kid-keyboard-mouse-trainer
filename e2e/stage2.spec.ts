import { expect, test, type Page } from '@playwright/test'
import { continueIfBreak, openCard } from './levels.js'

// Stage 2: Touch the Firefly, Follow the Firefly, Click the Frog (still), Catch the Leaf (moving),
// Wake the Animal, plus the shell's level-up and counter flow (played through Click the Frog).

/** Collect console errors and page crashes; each test asserts there are none. */
function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

async function openGame(page: Page, id: 'touch' | 'firefly' | 'click' | 'clickmove' | 'animal') {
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

// --- Click the Frog (still) and Catch the Leaf (moving) ---

/** Click the center of the target until the score reaches `expected`. */
async function clickTarget(page: Page, expected: number, autoContinue = true) {
  const progress = page.getByTestId('progress')
  const target = page.locator('[data-testid="click-target"][data-reacting="false"]')
  await expect(async () => {
    const box = (await target.boundingBox())!
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect(progress).toHaveAttribute('data-total', String(expected), { timeout: 300 })
  }).toPass({ timeout: 15_000, intervals: [100] })
  if (autoContinue) await continueIfBreak(page)
}

/** A point in the play area well away from the target's circle. */
async function emptySpot(page: Page) {
  const main = (await page.locator('main').boundingBox())!
  const box = (await page.getByTestId('click-target').boundingBox())!
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2
  const corners = [
    { x: main.x + 20, y: main.y + main.height - 20 },
    { x: main.x + main.width - 20, y: main.y + main.height - 20 },
    { x: main.x + 20, y: main.y + 80 },
    { x: main.x + main.width - 20, y: main.y + 80 },
  ]
  return corners.sort((p, q) => Math.hypot(q.x - cx, q.y - cy) - Math.hypot(p.x - cx, p.y - cy))[0]
}

for (const id of ['click', 'clickmove'] as const) {
  test(`${id}: clicking the target scores with a burst, empty space does nothing, 10 reach level 2`, async ({ page }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)
    await openGame(page, id)
    const target = page.getByTestId('click-target')
    await expect(target).toHaveAttribute('data-x', /\d+/)
    const startRadius = Number(await target.getAttribute('data-radius'))

    // Empty space: no score and no miss.
    const spot = await emptySpot(page)
    await page.mouse.click(spot.x, spot.y)
    await page.waitForTimeout(300)
    await expect(page.getByTestId('feedback')).toHaveCount(0)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')

    await clickTarget(page, 1)
    await expect(page.getByTestId('success-burst').first()).toBeAttached()
    await expect(target).toHaveAttribute('data-hits', '1')
    for (let n = 2; n <= 10; n++) await clickTarget(page, n)
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
    await expect(page.getByTestId('progress')).toHaveAttribute('data-progress', '0')
    // Level 2 shrinks the circle.
    expect(Number(await target.getAttribute('data-radius'))).toBeLessThan(startRadius)
    await clickTarget(page, 11)
    expect(errors).toEqual([])
  })
}

test('click: the target sits still, then shows up somewhere new after a click', async ({ page }) => {
  await openGame(page, 'click')
  const target = page.getByTestId('click-target')
  await expect(target).toHaveAttribute('data-x', /\d+/)
  const before = [await target.getAttribute('data-x'), await target.getAttribute('data-y')]
  await page.waitForTimeout(800)
  expect([await target.getAttribute('data-x'), await target.getAttribute('data-y')]).toEqual(before)
  await clickTarget(page, 1)
  await expect(target).toHaveAttribute('data-reacting', 'false')
  expect([await target.getAttribute('data-x'), await target.getAttribute('data-y')]).not.toEqual(before)
})

test('clickmove: the target keeps moving', async ({ page }) => {
  await openGame(page, 'clickmove')
  const target = page.getByTestId('click-target')
  await expect(target).toHaveAttribute('data-x', /\d+/)
  const before = [await target.getAttribute('data-x'), await target.getAttribute('data-y')]
  await page.waitForTimeout(800)
  expect([await target.getAttribute('data-x'), await target.getAttribute('data-y')]).not.toEqual(before)
})

test('click on the farm: a different animal each time', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('theme-farm').click()
  await openCard(page, 'click')
  await expect(page.getByTestId('game-title')).toHaveText('Click the Animals')
  const target = page.getByTestId('click-target')
  const first = await target.getAttribute('data-kind')
  expect(['pig', 'cow', 'sheep', 'chick']).toContain(first)
  await clickTarget(page, 1)
  await expect(target).toHaveAttribute('data-reacting', 'false')
  expect(await target.getAttribute('data-kind')).not.toEqual(first)
})

test('shell via Click the Frog: counter fills, level-up empties it, a miss changes nothing', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await openGame(page, 'click')
  const counter = page.getByTestId('progress')
  const level = page.getByTestId('level-badge')
  const filled = page.locator('[data-testid="counter-slot"][data-filled="true"]')

  // Ten frog shadows, no number on screen.
  await expect(page.getByTestId('counter-slot')).toHaveCount(10)
  await expect(filled).toHaveCount(0)
  for (let n = 1; n <= 4; n++) await clickTarget(page, n)
  await expect(filled).toHaveCount(4)

  // Clicking empty space is not a miss here, and the counter and level stay.
  const spot = await emptySpot(page)
  await page.mouse.click(spot.x, spot.y)
  await page.waitForTimeout(300)
  await expect(page.getByTestId('feedback')).toHaveCount(0)
  await expect(counter).toHaveAttribute('data-progress', '4')
  await expect(level).toHaveAttribute('data-level', '1')

  // The 10th click ends level 1 with a break: the counter stays full until the child presses the arrow.
  for (let n = 5; n <= 9; n++) await clickTarget(page, n)
  await clickTarget(page, 10, false)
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

  await clickTarget(page, 11)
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
  await expect(page.getByTestId('feedback')).toHaveText('Two quick clicks wake the owl.')
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '10')
  await wakeOne(page, 11)
  await wakeOne(page, 12)
  expect(errors).toEqual([])
})
