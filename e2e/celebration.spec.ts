import { expect, test, type Page } from '@playwright/test'
import { continueIfBreak, openCard } from './levels.js'

// The end-of-game treat (gift, bubbles, sticker pick, sticker book), the home sticker book,
// themed titles and counters. Played through Spell the Word: 5 words a level, the quickest full game.

function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

async function spellWord(page: Page, count: number) {
  const game = page.getByTestId('spell-word')
  await expect(game).toHaveAttribute('data-count', String(count))
  await expect(game).toHaveAttribute('data-ready', 'true')
  const word = (await game.getAttribute('data-word'))!
  for (const ch of word) await page.keyboard.press(ch)
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(count + 1))
  await continueIfBreak(page)
}

test('finishing level 3 opens the treat: gift, bubbles, pick a sticker, sticker book, play again', async ({ page }) => {
  test.setTimeout(240_000)
  const errors = watchErrors(page)
  await page.goto('/')
  await expect(page.getByTestId('open-sticker-book')).toHaveAttribute('data-count', '0')
  await openCard(page, 'spell')

  // Levels 1 and 2 end with a banner only; level 3 ends the game.
  for (let i = 0; i < 15; i++) {
    await spellWord(page, i)
    if (i < 14) await expect(page.getByTestId('celebration')).toHaveCount(0)
  }
  const treat = page.getByTestId('celebration')
  await expect(treat).toHaveAttribute('data-phase', 'gift')
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '3')

  // Open the present: bubbles to pop.
  await page.getByTestId('gift-box').click()
  await expect(treat).toHaveAttribute('data-phase', 'bubbles')
  const bubble = page.locator('[data-testid="bubble"][data-popped="false"]').first()
  await expect(bubble).toBeVisible()
  const viewH = page.viewportSize()!.height
  await expect.poll(async () => (await bubble.boundingBox())!.y + 80).toBeLessThan(viewH) // risen into view
  const box = (await bubble.boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(page.locator('[data-testid="bubble"][data-popped="true"]')).toHaveCount(1)

  // Skip the rest of the bubbles, then pick a sticker.
  await page.getByTestId('skip-bubbles').click()
  await expect(treat).toHaveAttribute('data-phase', 'sticker')
  const choices = page.getByTestId('sticker-choice')
  await expect(choices).toHaveCount(3)
  const picked = (await choices.first().getAttribute('data-sticker'))!
  await choices.first().click({ force: true }) // it wobbles, so it is never "stable"

  // It lands in the book.
  await expect(treat).toHaveAttribute('data-phase', 'book')
  await expect(page.locator(`[data-testid="sticker-slot"][data-sticker="${picked}"]`)).toHaveAttribute('data-collected', 'true')
  await expect(page.locator('[data-testid="sticker-slot"][data-collected="true"]')).toHaveCount(1)
  await expect(page.getByTestId('sticker-count')).toHaveText('1 of 27 stickers')

  // Level 3 can be played again...
  await page.getByTestId('repeat-level').click()
  await expect(treat).toHaveCount(0)
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '3')
  await expect(page.getByTestId('progress')).toHaveAttribute('data-progress', '0')
  for (let i = 0; i < 5; i++) {
    const game = page.getByTestId('spell-word')
    await expect(game).toHaveAttribute('data-count', String(i))
    await expect(game).toHaveAttribute('data-ready', 'true')
    for (const ch of (await game.getAttribute('data-word'))!) await page.keyboard.press(ch)
  }
  await page.getByTestId('gift-box').click()
  await page.getByTestId('skip-bubbles').click()
  await page.getByTestId('sticker-choice').first().click({ force: true })

  // ...and starting over goes back to level 1.
  await page.getByTestId('play-again').click()
  await expect(treat).toHaveCount(0)
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '1')
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')

  // The sticker is kept: the home sticker book shows it, even after a reload.
  await page.getByTestId('back-button').click()
  await page.reload()
  await expect(page.getByTestId('open-sticker-book')).toHaveAttribute('data-count', '2')
  await page.getByTestId('open-sticker-book').click()
  await expect(page.locator(`[data-testid="sticker-slot"][data-sticker="${picked}"]`)).toHaveAttribute('data-collected', 'true')
  await page.getByTestId('close-sticker-book').click()
  await expect(page.getByTestId('sticker-book')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('the break after level 1 can go home by way of the treat, which then offers only Home', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await page.goto('/')
  await openCard(page, 'spell')
  for (let i = 0; i < 5; i++) {
    const game = page.getByTestId('spell-word')
    await expect(game).toHaveAttribute('data-count', String(i))
    await expect(game).toHaveAttribute('data-ready', 'true')
    for (const ch of (await game.getAttribute('data-word'))!) await page.keyboard.press(ch)
  }
  const brk = page.getByTestId('level-break')
  await expect(brk).toHaveAttribute('data-level', '1')
  // Typing more doesn't skip the break or score.
  await page.keyboard.press('a')
  await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '5')

  await page.getByTestId('break-home').click()
  const treat = page.getByTestId('celebration')
  await expect(treat).toHaveAttribute('data-phase', 'gift')
  await page.getByTestId('gift-box').click()
  await page.getByTestId('skip-bubbles').click()
  await page.getByTestId('sticker-choice').first().click({ force: true })
  await expect(treat).toHaveAttribute('data-phase', 'book')
  await expect(page.getByTestId('play-again')).toHaveCount(0)
  await page.getByTestId('celebration-home').click()
  await expect(page.getByTestId('game-grid')).toBeVisible()
  await expect(page.getByTestId('open-sticker-book')).toHaveAttribute('data-count', '1')
  expect(errors).toEqual([])
})

test('the right arrow key also goes on from the break', async ({ page }) => {
  await page.goto('/')
  await openCard(page, 'spell')
  for (let i = 0; i < 5; i++) {
    const game = page.getByTestId('spell-word')
    await expect(game).toHaveAttribute('data-count', String(i))
    await expect(game).toHaveAttribute('data-ready', 'true')
    for (const ch of (await game.getAttribute('data-word'))!) await page.keyboard.press(ch)
  }
  await expect(page.getByTestId('level-break')).toBeVisible()
  await page.waitForTimeout(1000)
  await page.keyboard.press('ArrowRight')
  await expect(page.getByTestId('level-break')).toHaveCount(0)
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
})

test('titles and counters follow the theme: firefly in the forest, comet in space', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('card-touch')).toContainText('Touch the Firefly')
  await page.getByTestId('theme-space').click()
  await expect(page.getByTestId('card-touch')).toContainText('Touch the Comet')
  await expect(page.getByTestId('card-animal')).toContainText('Wake the Alien')
  await expect(page.getByTestId('card-monster')).toContainText('Feed the Alien')
  await openCard(page, 'touch')
  await expect(page.getByTestId('game-title')).toHaveText('Touch the Comet')
  await expect(page.getByTestId('counter-slot')).toHaveCount(10)
  await expect(page.getByTestId('scenery')).toHaveAttribute('data-scene', 'space')
})
