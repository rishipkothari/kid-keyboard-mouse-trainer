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

/** The game's key names (data-key) as Playwright key names. */
const PRESS: Record<string, string> = {
  space: 'Space',
  enter: 'Enter',
  arrowup: 'ArrowUp',
  arrowdown: 'ArrowDown',
  arrowleft: 'ArrowLeft',
  arrowright: 'ArrowRight',
}
const SPECIAL = Object.keys(PRESS)

async function open(page: Page, id: 'keys' | 'spell' | 'stars') {
  await page.goto('/')
  await openCard(page, id)
  await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '1')
}

// --- Key Critters ---

async function pressShownKey(page: Page): Promise<string> {
  const key = (await page.getByTestId('key-display').getAttribute('data-key'))!
  await page.keyboard.press(PRESS[key] ?? key)
  return key
}

test.describe('Key Critters', () => {
  test('the shown key scores; a wrong key is a miss; Shift does nothing', async ({ page }) => {
    const errors = watchErrors(page)
    await open(page, 'keys')
    const display = page.getByTestId('key-display')
    const game = page.getByTestId('key-critters')

    // Level 1 is the home row.
    await expect(display).toHaveAttribute('data-key-set', 'a s d f g h j k l')

    // Shift alone: neither right nor wrong.
    const before = await display.getAttribute('data-key')
    await page.keyboard.press('Shift')
    await expect(game).toHaveAttribute('data-misses', '0')
    await expect(display).toHaveAttribute('data-key', before!)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')

    // A wrong key (Q is never on the home row): a miss, no score, same key.
    await page.keyboard.press('q')
    await expect(game).toHaveAttribute('data-misses', '1')
    await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage')
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')
    await expect(display).toHaveAttribute('data-key', before!)

    // The right key (uppercase counts too) scores and brings a different key.
    await page.keyboard.press(before!.toUpperCase())
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')
    await expect(display).not.toHaveAttribute('data-key', before!)
    await expect(page.getByTestId('caught')).toHaveAttribute('data-count', '1')
    // Sparks burst on the key.
    const burst = (await page.getByTestId('success-burst').boundingBox())!
    const shown = (await display.boundingBox())!
    expect(Math.abs(burst.x - (shown.x + shown.width / 2))).toBeLessThan(30)
    expect(Math.abs(burst.y - (shown.y + shown.height / 2))).toBeLessThan(30)
    expect(errors).toEqual([])
  })

  test('10 keys reach level 2; 20 reach level 3 with Space, Enter and arrows', async ({ page }) => {
    test.setTimeout(60_000)
    const errors = watchErrors(page)
    await open(page, 'keys')
    const display = page.getByTestId('key-display')

    for (let i = 1; i <= 10; i++) {
      await pressShownKey(page)
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(i))
      await continueIfBreak(page)
    }
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
    await expect(display).toHaveAttribute('data-key-set', 'abcdefghijklmnopqrstuvwxyz'.split('').join(' '))
    await expect(page.getByTestId('keyboard-map')).toBeVisible()

    for (let i = 11; i <= 20; i++) {
      await pressShownKey(page)
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(i))
      await continueIfBreak(page)
    }
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '3')
    await expect(page.getByTestId('celebration')).toHaveCount(0)

    // Level 3: special keys are in the set, and one comes up within three keys.
    await expect(page.getByTestId('progress')).toHaveAttribute('data-progress', '0')
    const set = (await display.getAttribute('data-key-set'))!.split(' ')
    for (const k of SPECIAL) expect(set).toContain(k)

    const seen: string[] = []
    for (let i = 1; i <= 3; i++) {
      seen.push(await pressShownKey(page))
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(20 + i))
    }
    expect(seen.some((k) => SPECIAL.includes(k))).toBe(true)
    expect(errors).toEqual([])
  })
})

// --- Spell the Word ---

async function spellCurrentWord(page: Page, count: number): Promise<string> {
  const game = page.getByTestId('spell-word')
  await expect(game).toHaveAttribute('data-count', String(count))
  await expect(game).toHaveAttribute('data-ready', 'true')
  const word = (await game.getAttribute('data-word'))!
  for (const ch of word) await page.keyboard.press(ch)
  return word
}

test.describe('Spell the Word', () => {
  test('typing the letters completes the word; a wrong letter is a miss and waits', async ({ page }) => {
    const errors = watchErrors(page)
    await open(page, 'spell')
    const game = page.getByTestId('spell-word')
    const word = (await game.getAttribute('data-word'))!
    expect(['cat', 'dog', 'sun', 'hat', 'cup']).toContain(word)
    await expect(page.getByTestId('blank')).toHaveCount(3)

    await page.keyboard.press(word[0])
    await expect(game).toHaveAttribute('data-typed', '1')

    // Wrong letter: a miss, and the word does not advance.
    const wrong = word[1] === 'z' ? 'q' : 'z'
    await page.keyboard.press(wrong)
    await expect(game).toHaveAttribute('data-misses', '1')
    await expect(game).toHaveAttribute('data-typed', '1')
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')

    // Space and Shift are not tries.
    await page.keyboard.press('Space')
    await page.keyboard.press('Shift')
    await expect(game).toHaveAttribute('data-misses', '1')

    for (const ch of word.slice(1)) await page.keyboard.press(ch)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')
    await expect(game).toHaveAttribute('data-ready', 'false')
    expect(errors).toEqual([])
  })

  test('five words complete level 1', async ({ page }) => {
    const errors = watchErrors(page)
    await open(page, 'spell')
    const words: string[] = []
    for (let i = 0; i < 5; i++) {
      words.push(await spellCurrentWord(page, i))
      await expect(page.getByTestId('progress')).toHaveAttribute('data-total', String(i + 1))
      await continueIfBreak(page)
    }
    await expect(page.getByTestId('level-badge')).toHaveAttribute('data-level', '2')
    await expect(page.getByTestId('celebration')).toHaveCount(0)
    // No word repeats within the level's list.
    expect(new Set(words).size).toBe(5)
    expect(errors).toEqual([])
  })
})

// --- Falling Stars ---

test.describe('Falling Stars', () => {
  test('typing the falling word catches a star', async ({ page }) => {
    const errors = watchErrors(page)
    await open(page, 'stars')
    const word = page.getByTestId('falling-word').first()
    await expect(word).toBeVisible()
    const text = (await word.getAttribute('data-word'))!
    expect(text).toHaveLength(3)

    // A key that starts no word on screen does nothing.
    const typo = 'abcdefghijklmnopqrstuvwxyz'.split('').find((c) => c !== text[0])!
    await page.keyboard.press(typo)
    await expect(word).toHaveAttribute('data-typed', '0')

    for (const ch of text) await page.keyboard.press(ch)
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '1')
    await expect(page.getByTestId('falling-stars')).toHaveAttribute('data-caught', '1')
    await expect(page.getByTestId('falling-stars')).toHaveAttribute('data-landed', '0')
    expect(errors).toEqual([])
  })

  test('a word left alone lands and counts as a miss', async ({ page }) => {
    test.setTimeout(60_000)
    const errors = watchErrors(page)
    await open(page, 'stars')
    await expect(page.getByTestId('falling-word')).toHaveCount(1)
    await expect(page.getByTestId('falling-stars')).toHaveAttribute('data-landed', '1', { timeout: 40_000 })
    await expect(page.getByTestId('feedback')).toHaveAttribute('data-kind', 'encourage')
    await expect(page.getByTestId('progress')).toHaveAttribute('data-total', '0')
    expect(errors).toEqual([])
  })
})
