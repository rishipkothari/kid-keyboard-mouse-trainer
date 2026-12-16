import { expect, test, type Page } from '@playwright/test'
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

async function open(page: Page, id: 'count' | 'code') {
  await page.goto('/')
  await openCard(page, id)
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '1')
}

// --- Count and Press ---

/** Waits for a fresh group, presses its number, and returns it. */
async function answerCount(page: Page, key = (n: string) => n): Promise<string> {
  const game = page.getByTestId('count-game')
  await expect(game).toHaveAttribute('data-ready', 'true')
  const n = (await game.getAttribute('data-count'))!
  await page.keyboard.press(key(n))
  return n
}

test.describe('Count and Press', () => {
  test('the right number scores; a wrong one at level 1 wiggles and hints but is no miss', async ({ page }) => {
    const errors = watchErrors(page)
    await open(page, 'count')
    await expect(page.getByTestId('game-title')).toHaveText('Count the Acorns')
    const game = page.getByTestId('count-game')
    await expect(game).toHaveAttribute('data-max', '3')
    const n = Number(await game.getAttribute('data-count'))
    expect(n).toBeGreaterThanOrEqual(1)
    expect(n).toBeLessThanOrEqual(3)
    await expect(page.getByTestId('count-object')).toHaveCount(n)
    await expect(page.getByTestId('num-key')).toHaveCount(10)

    // A letter is not a try at all.
    await page.keyboard.press('a')
    await expect(game).toHaveAttribute('data-wrong', '0')

    // A wrong number: the objects wiggle and the answer's outline shows, but it is not a miss.
    await page.keyboard.press('9')
    await expect(game).toHaveAttribute('data-wrong', '1')
    await expect(game).toHaveAttribute('data-misses', '0')
    await expect(page.getByTestId('count-ghost')).toHaveText(String(n))
    await expect(page.getByTestId('feedback')).toHaveCount(0)
    await expect(page.getByTestId('num-key').and(page.locator('[data-key="9"]'))).toHaveAttribute('data-lit', 'true')
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')

    // The right number: the objects count off one by one, then it scores with a burst.
    await page.keyboard.press(String(n))
    await expect(game).toHaveAttribute('data-ready', 'false')
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')
    await expect(page.getByTestId('success-burst')).toHaveCount(1)
    await expect(game).toHaveAttribute('data-ready', 'true')
    await expect(game).toHaveAttribute('data-round', '1')
    expect(errors).toEqual([])
  })

  test('numpad digits count too; the right key glows after a quiet moment at level 1', async ({ page }) => {
    const errors = watchErrors(page)
    await open(page, 'count')
    const game = page.getByTestId('count-game')
    const n = (await game.getAttribute('data-count'))!
    await expect(page.locator('[data-testid="num-key"][data-hint]')).toHaveAttribute('data-key', n, { timeout: 6000 })
    await page.keyboard.press(`Numpad${n}`)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')
    await answerCount(page, (d) => `Numpad${d}`)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '2')
    expect(errors).toEqual([])
  })

  test('10 groups reach level 2, with counts up to 6 and wrong numbers as gentle misses', async ({ page }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)
    await open(page, 'count')
    for (let i = 1; i <= 10; i++) {
      const n = Number(await answerCount(page))
      expect(n).toBeLessThanOrEqual(3)
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(i))
      if (i === 10) await expect(page.getByTestId('level-break')).toBeVisible()
      await continueIfBreak(page)
    }
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
    const game = page.getByTestId('count-game')
    await expect(game).toHaveAttribute('data-max', '6')
    await expect(game).toHaveAttribute('data-ready', 'true')

    const n = Number(await game.getAttribute('data-count'))
    expect(n).toBeGreaterThanOrEqual(1)
    expect(n).toBeLessThanOrEqual(6)
    await page.keyboard.press('7') // never right below level 3
    await expect(game).toHaveAttribute('data-misses', '1')
    await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage')
    await page.keyboard.press(String(n))
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '11')
    expect(errors).toEqual([])
  })
})

// --- Number Code ---

/** Waits for a fresh code, types it, and returns it. */
async function typeCode(page: Page): Promise<string> {
  const game = page.getByTestId('code-game')
  await expect(game).toHaveAttribute('data-ready', 'true')
  const code = (await game.getAttribute('data-code'))!
  for (const d of code) await page.keyboard.press(d)
  return code
}

test.describe('Number Code', () => {
  test('typing the code opens the door; a wrong digit at level 1 shakes and waits', async ({ page }) => {
    const errors = watchErrors(page)
    await open(page, 'code')
    await expect(page.getByTestId('game-title')).toHaveText('Treehouse Code')
    const game = page.getByTestId('code-game')
    const code = (await game.getAttribute('data-code'))!
    expect(code).toMatch(/^[1-9]{2}$/)
    await expect(page.getByTestId('code-tile')).toHaveCount(2)

    await page.keyboard.press(code[0])
    await expect(game).toHaveAttribute('data-typed', '1')

    // Wrong digit: no miss at level 1, the code waits.
    const wrong = code[1] === '5' ? '6' : '5'
    await page.keyboard.press(wrong)
    await expect(game).toHaveAttribute('data-wrong', '1')
    await expect(game).toHaveAttribute('data-misses', '0')
    await expect(game).toHaveAttribute('data-typed', '1')
    await expect(page.getByTestId('feedback')).toHaveCount(0)

    // Letters, Space and Shift are not tries.
    await page.keyboard.press('x')
    await page.keyboard.press('Space')
    await page.keyboard.press('Shift')
    await expect(game).toHaveAttribute('data-wrong', '1')

    await page.keyboard.press(`Numpad${code[1]}`)
    await expect(game).toHaveAttribute('data-typed', '2')
    await expect(page.getByTestId('door')).toHaveAttribute('data-open', 'true')
    await expect(page.getByTestId('door-friend')).toBeVisible()
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')
    await expect(page.getByTestId('success-burst')).toHaveCount(1)

    // Then a fresh code with the door shut again.
    await expect(game).toHaveAttribute('data-round', '1')
    await expect(page.getByTestId('door')).toHaveAttribute('data-open', 'false')
    expect(await game.getAttribute('data-code')).not.toBe(code)
    expect(errors).toEqual([])
  })

  test('5 codes reach level 2 with 3-digit codes, where a wrong digit is a gentle miss', async ({ page }) => {
    test.setTimeout(60_000)
    const errors = watchErrors(page)
    await open(page, 'code')
    for (let i = 1; i <= 5; i++) {
      expect(await typeCode(page)).toHaveLength(2)
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(i))
      if (i === 5) await expect(page.getByTestId('level-break')).toBeVisible()
      await continueIfBreak(page)
    }
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
    const game = page.getByTestId('code-game')
    await expect(game).toHaveAttribute('data-ready', 'true')
    const code = (await game.getAttribute('data-code'))!
    expect(code).toMatch(/^[0-9]{3}$/)
    await expect(page.getByTestId('code-tile')).toHaveCount(3)

    await page.keyboard.press(code[0] === '5' ? '6' : '5')
    await expect(game).toHaveAttribute('data-misses', '1')
    await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage')
    await expect(game).toHaveAttribute('data-typed', '0')

    await typeCode(page)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '6')
    expect(errors).toEqual([])
  })

  test('themes rename the games', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('theme-space').click()
    await openCard(page, 'code')
    await expect(page.getByTestId('game-title')).toHaveText('Rocket Code')
    await page.getByTestId('back-button').click()
    await page.getByTestId('theme-farm').click()
    await openCard(page, 'count')
    await expect(page.getByTestId('game-title')).toHaveText('Count the Eggs')
  })
})
