import { expect, test } from '@playwright/test'
import { openCard } from './levels.js'

// The big pointer and its sonar, the in-game theme menu, and repeating a level.

for (const [width, height, min, max] of [
  [800, 600, 36, 42],
  [1920, 1080, 65, 75],
  [3840, 2160, 130, 150],
]) {
  test(`the pointer suits a ${width}x${height} screen and replaces the system one`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height }, screen: { width, height } })
    await page.goto('/')
    const pointer = page.getByTestId('big-pointer')
    await expect(pointer).toBeHidden()
    await page.mouse.move(200, 150)
    await expect(pointer.locator('svg')).toBeVisible()
    await expect(pointer).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 200, 150)')
    await expect(page.getByTestId('card-touch')).toHaveCSS('cursor', 'none')
    const size = Number(await pointer.getAttribute('data-size'))
    expect(size).toBeGreaterThanOrEqual(min)
    expect(size).toBeLessThanOrEqual(max)
    await page.getByTestId('card-touch').hover()
    await expect(pointer).toHaveAttribute('data-over', 'true')
    await page.close()
  })
}

test('a still mouse gets sonar rings in mouse games until it moves, and none in keyboard games', async ({ page }) => {
  await page.goto('/')
  await openCard(page, 'clickmove')
  const sonar = page.getByTestId('pointer-sonar')
  await page.waitForTimeout(4000)
  await expect(sonar).toHaveCount(0)
  await expect(sonar).toHaveCount(1, { timeout: 4000 })
  await page.mouse.move(300, 400)
  await expect(sonar).toHaveCount(0)
  await page.getByTestId('back-button').click()
  await openCard(page, 'keys')
  await page.waitForTimeout(7000)
  await expect(sonar).toHaveCount(0)
})

test('the theme menu changes a game mid-level and keeps the score', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 800, height: 600 })
  await page.goto('/')
  await openCard(page, 'spell')
  const game = page.getByTestId('spell-word')
  await expect(game).toHaveAttribute('data-ready', 'true')
  for (const ch of (await game.getAttribute('data-word'))!) await page.keyboard.press(ch)
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')

  const root = page.locator('[data-theme]')
  await page.getByTestId('theme-menu').click()
  await page.getByTestId('game-theme-farm').click()
  await expect(root).toHaveAttribute('data-theme', 'farm')
  await expect(page.getByTestId('game-theme-farm')).toHaveCount(0)
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')
  // Typing goes to the game, not the menu button.
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('game-theme-farm')).toHaveCount(0)
  await page.getByTestId('back-button').click()

  // Every game survives a switch through all the themes.
  for (const id of ['touch', 'firefly', 'click', 'clickmove', 'animal', 'monster', 'climb', 'bee', 'keys', 'drops', 'peekaboo', 'stars', 'count', 'code', 'arrows', 'pick']) {
    await openCard(page, id)
    for (const name of ['space', 'farm', 'forest']) {
      await page.getByTestId('theme-menu').click()
      await page.getByTestId(`game-theme-${name}`).click()
      await expect(root).toHaveAttribute('data-theme', name)
    }
    await page.getByTestId('back-button').click()
  }
  expect(errors).toEqual([])
})

test('in Random mode the theme menu changes only that game', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('theme-random').click()
  const themes = () => page.locator('[data-card-theme]').evaluateAll((c) => c.map((x) => x.getAttribute('data-card-theme')))
  const before = await themes()
  const next = before[0] === 'farm' ? 'space' : 'farm'
  await openCard(page, 'touch')
  await page.getByTestId('theme-menu').click()
  await page.getByTestId(`game-theme-${next}`).click()
  await page.getByTestId('back-button').click()
  expect(await themes()).toEqual([next, ...before.slice(1)])
})

test('a finished level can be repeated from the break', async ({ page }) => {
  await page.goto('/')
  await openCard(page, 'spell')
  const playLevel = async () => {
    for (let i = 0; i < 5; i++) {
      const game = page.getByTestId('spell-word')
      await expect(game).toHaveAttribute('data-count', String(i))
      await expect(game).toHaveAttribute('data-ready', 'true')
      for (const ch of (await game.getAttribute('data-word'))!) await page.keyboard.press(ch)
    }
    await expect(page.getByTestId('level-break')).toHaveAttribute('data-level', '1')
  }
  await playLevel()
  await page.getByTestId('break-repeat').click()
  await expect(page.getByTestId('level-break')).toHaveCount(0)
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '1')
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')
  await playLevel()
  await page.getByTestId('break-next').click({ force: true })
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
})
