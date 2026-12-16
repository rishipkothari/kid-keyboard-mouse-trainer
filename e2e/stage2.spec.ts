import { expect, test, type Page } from '@playwright/test'

// Stage 2: Touch the Firefly, Follow the Firefly, Pop the Balloon, Wake the Animal,
// plus the shell's level-up, stars and round-complete flow (played through Pop the Balloon).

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
  await page.getByTestId(`card-${id}`).click()
  await expect(page.getByTestId(`${id}-game`)).toBeVisible()
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '1')
}

// --- Touch the Firefly (still) and Follow the Firefly (moving) ---

/** Keep the mouse on the friend's center (following it if it moves) until the score reaches `expected`. */
async function holdOnFirefly(page: Page, expected: number) {
  const progress = page.getByTestId('progress')
  const deadline = Date.now() + 15_000
  while ((await progress.textContent()) !== `${expected} / 10`) {
    expect(Date.now()).toBeLessThan(deadline)
    const box = await page.getByTestId('firefly').boundingBox()
    if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.waitForTimeout(30)
  }
}

for (const id of ['touch', 'firefly'] as const) {
  test(`${id}: holding the mouse on it scores, and 5 in a row reach level 2`, async ({ page }) => {
    test.setTimeout(60_000)
    const errors = watchErrors(page)
    await openGame(page, id)
    await expect(page.getByTestId('progress')).toHaveText('0 / 10')
    const anchor = page.getByTestId('firefly-anchor')
    const startRadius = Number(await anchor.getAttribute('data-radius'))

    await holdOnFirefly(page, 1)
    await expect(page.getByTestId('firefly')).toHaveAttribute('data-caught', '1')
    for (let n = 2; n <= 5; n++) await holdOnFirefly(page, n)
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
    await expect(page.getByTestId('stars')).toHaveAttribute('data-stars', '5')
    // Level 2 shrinks the catch circle.
    expect(Number(await anchor.getAttribute('data-radius'))).toBeLessThan(startRadius)

    await holdOnFirefly(page, 6)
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
    await expect(page.getByTestId('progress')).toHaveText('0 / 10')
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
async function popBalloon(page: Page, expected: number) {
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
    await expect(progress).toHaveText(`${expected} / 10`, { timeout: 300 })
  }).toPass({ timeout: 15_000, intervals: [100] })
}

test('balloon: clicking pops it, clicking the sky does nothing, 5 pops reach level 2', async ({ page }) => {
  const errors = watchErrors(page)
  await openGame(page, 'balloon')

  // Empty sky: no score and no miss.
  const main = (await page.locator('main').boundingBox())!
  await page.mouse.click(main.x + 10, main.y + 70)
  await expect(page.getByTestId('feedback')).toHaveCount(0)

  await popBalloon(page, 1)
  await expect(page.getByTestId('burst').first()).toBeAttached()
  for (let n = 2; n <= 5; n++) await popBalloon(page, n)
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
  await expect(page.getByTestId('progress')).toHaveText('0 / 10')
})

test('shell via balloons: level-up banner, stars, miss resets stars, round complete and continue', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await openGame(page, 'balloon')
  const stars = page.getByTestId('stars')
  const level = page.getByTestId('level-badge')

  for (let n = 1; n <= 4; n++) await popBalloon(page, n)
  await expect(stars).toHaveAttribute('data-stars', '4')
  await popBalloon(page, 5)
  await expect(page.getByTestId('level-up')).toHaveText('Level 2!')
  await expect(level).toHaveAttribute('data-level', '2')
  await expect(stars).toHaveAttribute('data-stars', '5')

  // Let a balloon get away: stars reset, the level stays.
  await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage', { timeout: 20_000 })
  await expect(stars).toHaveAttribute('data-stars', '0')
  await expect(level).toHaveAttribute('data-level', '2')

  // Five more in a row finish the round (and earn level 3 on the way).
  for (let n = 6; n <= 10; n++) await popBalloon(page, n)
  const overlay = page.getByTestId('round-complete')
  await expect(overlay).toBeVisible()
  await expect(level).toHaveAttribute('data-level', '3')
  await overlay.click({ position: { x: 20, y: 20 } })
  await expect(overlay).toBeHidden()
  await expect(page.getByTestId('progress')).toHaveText('0 / 10')
  await expect(level).toHaveAttribute('data-level', '3')

  // The new round plays on.
  await popBalloon(page, 1)
  expect(errors).toEqual([])
})

test('shell via balloons: round complete dismisses itself after 3 seconds', async ({ page }) => {
  test.setTimeout(90_000)
  await openGame(page, 'balloon')
  for (let n = 1; n <= 10; n++) await popBalloon(page, n)
  const overlay = page.getByTestId('round-complete')
  await expect(overlay).toBeVisible()
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '3') // 10 in a row
  await page.waitForTimeout(2000)
  await expect(overlay).toBeVisible()
  await expect(overlay).toBeHidden({ timeout: 3000 })
  await expect(page.getByTestId('progress')).toHaveText('0 / 10')
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '3')
})

// --- Wake the Animal ---

const sleeping = (page: Page) => page.locator('[data-testid="animal"][data-awake="false"]')

async function wakeOne(page: Page, expected: number) {
  await sleeping(page).first().dblclick()
  await expect(page.getByTestId('progress')).toHaveText(`${expected} / 8`)
}

test('animal: a single click wiggles (a miss), a double-click wakes, 5 wakes reach level 2', async ({ page }) => {
  test.setTimeout(60_000)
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
  await expect(page.getByTestId('progress')).toHaveText('0 / 8')

  // Double-click: awake, and no wiggle-miss afterwards.
  await animal.dblclick()
  await expect(animal).toHaveAttribute('data-awake', 'true')
  await expect(page.getByTestId('progress')).toHaveText('1 / 8')
  await page.waitForTimeout(500)
  await expect(page.getByTestId('stars')).toHaveAttribute('data-stars', '1')
  await expect(animal).toHaveAttribute('data-wiggles', '0')

  // A fresh sleepy animal arrives; four more wakes reach level 2.
  for (let n = 2; n <= 5; n++) await wakeOne(page, n)
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')

  // Level 2: two animals, a soft timer, and a hint on a single click.
  await expect(sleeping(page)).toHaveCount(2)
  await expect(page.getByTestId('animal-timer')).toBeVisible()
  await sleeping(page).first().click()
  await expect(page.getByTestId('feedback')).toHaveText('Try double clicking!')
  await expect(page.getByTestId('progress')).toHaveText('5 / 8')
  await wakeOne(page, 6)
  await wakeOne(page, 7)
  expect(errors).toEqual([])
})
