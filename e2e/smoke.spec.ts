import { expect, test, type Page } from '@playwright/test'
import { openCard } from './levels.js'

const MOUSE_IDS = ['touch', 'firefly', 'click', 'clickmove', 'animal', 'monster', 'climb', 'bee']
const KEYBOARD_IDS = ['keys', 'drops', 'peekaboo', 'spell', 'stars', 'count', 'code', 'arrows', 'pick']
const GAME_IDS = [...MOUSE_IDS, ...KEYBOARD_IDS]

/** Collect console errors and page crashes; each test asserts there are none. */
function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

test('home shows the title and one section of game cards at a time: mouse, then keyboard', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Kids Computer Skills' })).toBeVisible()
  const cards = page.locator('[data-testid^="card-"]')
  await expect(page.getByTestId('section-mouse')).toHaveAttribute('aria-selected', 'true')
  for (const id of MOUSE_IDS) await expect(page.getByTestId(`card-${id}`)).toBeVisible()
  await expect(cards).toHaveCount(MOUSE_IDS.length)
  await page.getByTestId('section-keyboard').click()
  for (const id of KEYBOARD_IDS) await expect(page.getByTestId(`card-${id}`)).toBeVisible()
  await expect(cards).toHaveCount(KEYBOARD_IDS.length)
  // The section stays picked after playing a game.
  await openCard(page, KEYBOARD_IDS[0])
  await page.getByTestId('back-button').click()
  await expect(page.getByTestId('game-grid')).toHaveAttribute('data-section', 'keyboard')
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

  await openCard(page, 'click')
  await expect(root).toHaveAttribute('data-theme', 'farm')
})

test('random gives each game its own theme, and the game opens in it', async ({ page }) => {
  await page.goto('/')
  const root = page.locator('[data-theme]')
  await page.getByTestId('theme-random').click()
  await expect(root).toHaveAttribute('data-theme', 'mixed')
  await expect(page.getByTestId('theme-random')).toHaveText('Shuffle')

  // Every shuffle deals out all three themes in each section.
  for (let roll = 0; roll < 5; roll++) {
    await page.getByTestId(roll % 2 ? 'section-keyboard' : 'section-mouse').click()
    const themes = await page.locator('[data-card-theme]').evaluateAll((cards) =>
      cards.map((c) => c.getAttribute('data-card-theme')),
    )
    expect(new Set(themes)).toEqual(new Set(['forest', 'space', 'farm']))
    await page.getByTestId('theme-random').click()
  }

  for (const id of ['firefly', 'keys', 'stars']) {
    await page.getByTestId(MOUSE_IDS.includes(id) ? 'section-mouse' : 'section-keyboard').click()
    const cardTheme = await page.getByTestId(`card-${id}`).getAttribute('data-card-theme')
    expect(['forest', 'space', 'farm']).toContain(cardTheme)
    await openCard(page, id)
    await expect(root).toHaveAttribute('data-theme', cardTheme!)
    await page.getByTestId('back-button').click()
    await expect(root).toHaveAttribute('data-theme', 'mixed')
  }
})

test('every card opens its game and the back button returns home', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  for (const id of GAME_IDS) {
    await openCard(page, id)
    await expect(page.getByTestId('game-title')).toBeVisible()
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '1')
    await page.getByTestId('back-button').click()
    await expect(page.getByTestId('game-grid')).toBeVisible()
  }
  expect(errors).toEqual([])
})

// Level-up flows are tested per game in e2e/stage*.spec.ts, and the end-of-game treat in e2e/celebration.spec.ts.
