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

async function open(page: Page, id: 'drops' | 'peekaboo') {
  await page.goto('/')
  await openCard(page, id)
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '1')
}

/** A lowercase letter that none of the targets on screen carry (and, at level 1, not on the home row). */
async function wrongLetter(targets: Locator): Promise<string> {
  const shown = await targets.evaluateAll((els) => els.map((el) => el.getAttribute('data-letter')))
  return 'qwertyuiopzxcvbnm'.split('').find((c) => !shown.includes(c))!
}

const GAMES = [
  { id: 'drops', name: 'Letter Drops', game: 'letter-drops', target: '[data-testid="drop"]' },
  { id: 'peekaboo', name: 'Peekaboo Keys', game: 'peekaboo', target: '[data-testid="peeker"][data-state="up"]' },
] as const

for (const g of GAMES) {
  test.describe(g.name, () => {
    test('typing the shown letter scores; a wrong key at level 1 is not a miss', async ({ page }) => {
      const errors = watchErrors(page)
      await open(page, g.id)
      const game = page.getByTestId(g.game)
      const targets = page.locator(g.target)
      await expect(targets).toHaveCount(1)
      const letter = (await targets.first().getAttribute('data-letter'))!
      expect('asdfghjkl').toContain(letter)

      // A wrong key at level 1: nothing is lost, no miss message.
      await page.keyboard.press(await wrongLetter(targets))
      await expect(game).toHaveAttribute('data-wrong', '1')
      await expect(game).toHaveAttribute('data-misses', '0')
      await expect(page.locator('[data-testid="feedback"][data-kind="encourage"]')).toHaveCount(0)
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')

      // Shift alone is neither right nor wrong.
      await page.keyboard.press('Shift')
      await expect(game).toHaveAttribute('data-wrong', '1')

      // The right letter scores, with the success burst.
      await page.keyboard.press(letter)
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')
      await expect(page.getByTestId('success-burst')).toHaveCount(1)
      await expect(game).toHaveAttribute('data-caught', '1')
      expect(errors).toEqual([])
    })

    test('10 letters reach the level break; level 2 has more on screen and a wrong key is a gentle miss', async ({ page }) => {
      test.setTimeout(90_000)
      const errors = watchErrors(page)
      await open(page, g.id)
      const targets = page.locator(g.target)

      for (let i = 1; i <= 10; i++) {
        await expect(targets.first()).toBeVisible()
        const letter = (await targets.first().getAttribute('data-letter'))!
        await page.keyboard.press(letter)
        await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(i))
        if (i === 10) await expect(page.getByTestId('level-break')).toBeVisible()
        await continueIfBreak(page)
      }
      await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')

      const game = page.getByTestId(g.game)
      await expect(game).toHaveAttribute('data-level', '2')
      if (g.id === 'peekaboo') await expect(page.getByTestId('hole')).toHaveCount(4)
      // Two at once now (the second joins after a moment).
      await expect(targets).toHaveCount(2, { timeout: 15_000 })

      await page.keyboard.press(await wrongLetter(targets))
      await expect(game).toHaveAttribute('data-misses', '1')
      await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage')
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '10')
      expect(errors).toEqual([])
    })
  })
}

test('Letter Drops: a letter left alone at level 1 lands softly, no miss, and a new one comes', async ({ page }) => {
  test.setTimeout(60_000)
  const errors = watchErrors(page)
  await open(page, 'drops')
  const game = page.getByTestId('letter-drops')
  await expect(page.getByTestId('drop')).toHaveCount(1)
  const first = await page.getByTestId('drop').getAttribute('data-drop-id')
  await expect(page.getByTestId('drop').first()).toHaveAttribute('data-state', 'landed', { timeout: 20_000 })
  await expect(game).toHaveAttribute('data-landed', '1', { timeout: 5_000 })
  await expect(game).toHaveAttribute('data-misses', '0')
  await expect(page.getByTestId('drop')).toHaveCount(1)
  await expect(page.getByTestId('drop')).not.toHaveAttribute('data-drop-id', first!)
  expect(errors).toEqual([])
})
