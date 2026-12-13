import { expect, test, type Page } from '@playwright/test'

const GAME_IDS = ['firefly', 'balloon', 'animal', 'monster', 'bee', 'keys', 'spell', 'stars']

/** Collect console errors and page crashes; each test asserts there are none. */
function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

test('home shows the title and all 8 game cards', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Kids Computer Skills' })).toBeVisible()
  for (const id of GAME_IDS) await expect(page.getByTestId(`card-${id}`)).toBeVisible()
  expect(errors).toEqual([])
})

test('picking a theme recolors home, and games open in that theme', async ({ page }) => {
  await page.goto('/')
  const root = page.locator('[data-theme]')

  await expect(root).toHaveAttribute('data-theme', 'forest')
  await expect(root).toHaveCSS('background-color', 'rgb(26, 58, 42)') // #1a3a2a
  await page.getByTestId('theme-space').click()
  await expect(root).toHaveAttribute('data-theme', 'space')
  await expect(root).toHaveCSS('background-color', 'rgb(13, 13, 43)') // #0d0d2b
  await page.getByTestId('theme-farm').click()
  await expect(root).toHaveAttribute('data-theme', 'farm')
  await expect(root).toHaveCSS('background-color', 'rgb(245, 230, 200)') // #f5e6c8

  await page.getByTestId('card-balloon').click()
  await expect(root).toHaveAttribute('data-theme', 'farm')
})

test('random gives each game its own theme, and the game opens in it', async ({ page }) => {
  await page.goto('/')
  const root = page.locator('[data-theme]')
  await page.getByTestId('theme-random').click()
  await expect(root).toHaveAttribute('data-theme', 'mixed')
  await expect(page.getByTestId('theme-random')).toHaveText('Shuffle')

  // Every shuffle deals out all three themes.
  for (let roll = 0; roll < 5; roll++) {
    const themes = await page.locator('[data-card-theme]').evaluateAll((cards) =>
      cards.map((c) => c.getAttribute('data-card-theme')),
    )
    expect(new Set(themes)).toEqual(new Set(['forest', 'space', 'farm']))
    await page.getByTestId('theme-random').click()
  }

  for (const id of ['firefly', 'keys', 'stars']) {
    const cardTheme = await page.getByTestId(`card-${id}`).getAttribute('data-card-theme')
    expect(['forest', 'space', 'farm']).toContain(cardTheme)
    await page.getByTestId(`card-${id}`).click()
    await expect(root).toHaveAttribute('data-theme', cardTheme!)
    await page.getByTestId('back-button').click()
    await expect(root).toHaveAttribute('data-theme', 'mixed')
  }
})

test('every card opens its game and the back button returns home', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  for (const id of GAME_IDS) {
    await page.getByTestId(`card-${id}`).click()
    await expect(page.getByTestId('game-title')).toBeVisible()
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '1')
    await page.getByTestId('back-button').click()
    await expect(page.getByTestId('game-grid')).toBeVisible()
  }
  expect(errors).toEqual([])
})

test('5 successes in a row level up; a miss resets the stars but not the level', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('card-firefly').click()
  const target = page.getByTestId('target')

  for (let i = 0; i < 5; i++) await target.click()
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
  await expect(page.getByTestId('level-up')).toHaveText('Level 2!')
  await expect(page.getByTestId('stars')).toHaveAttribute('data-stars', '5')

  await page.getByTestId('placeholder-game').click({ position: { x: 10, y: 10 } })
  await expect(page.getByTestId('stars')).toHaveAttribute('data-stars', '0')
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
  await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage')
})

test('meeting the goal shows round complete; continuing keeps the level', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('card-spell').click() // goal: 5
  for (let i = 0; i < 5; i++) await page.getByTestId('target').click()

  await expect(page.getByTestId('round-complete')).toBeVisible()
  await page.getByTestId('round-complete').click()
  await expect(page.getByTestId('round-complete')).toBeHidden()
  await expect(page.getByTestId('progress')).toHaveText('0 / 5')
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
})

test('round complete dismisses itself after 3 seconds', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('card-spell').click()
  for (let i = 0; i < 5; i++) await page.getByTestId('target').click()
  await expect(page.getByTestId('round-complete')).toBeVisible()
  await expect(page.getByTestId('round-complete')).toBeHidden({ timeout: 5000 })
})
