// The spoken cues: every line has a clip, and the games say the right ones.
import { existsSync, readdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { allPrompts } from '../src/voice/prompts.ts'
import { openCard } from './levels.js'

const CLIPS = new URL('../src/voice/clips/', import.meta.url)

/** The last line that started playing, as its prompt keys. */
const said = (page: Page) => page.locator('html')

test('every prompt has a clip, and no clip is left over', () => {
  const keys = allPrompts().map((p) => p.key)
  expect(new Set(keys).size).toBe(keys.length)
  const missing = keys.filter((k) => !existsSync(new URL(`${k}.mp3`, CLIPS)))
  expect(missing, 'run scripts/voice/generate.py').toEqual([])
  const extra = readdirSync(CLIPS).filter((f) => f.endsWith('.mp3') && !(keys as string[]).includes(f.slice(0, -4)))
  expect(extra).toEqual([])
})

test('no line uses praise or judgment', () => {
  for (const { text } of allPrompts()) expect(text).not.toMatch(/\b(good|great|nice|perfect|awesome|smart|proud|wrong|oops|almost)\b/i)
})

test('Wake the Owl: says what to do, helps after one click, says what happened, and repeats on request', async ({ page }) => {
  await page.goto('/')
  await openCard(page, 'animal')
  await expect(said(page)).toHaveAttribute('data-voice', 'wake-owl')
  const owl = page.getByTestId('animal')
  await owl.click({ force: true })
  await expect(page.getByTestId('feedback')).toHaveText('Two quick clicks wake the owl.')
  await expect(said(page)).toHaveAttribute('data-voice', 'two-clicks-owl')
  await owl.dblclick({ force: true })
  await expect(page.getByTestId('feedback')).toHaveText('Two quick clicks. The owl woke up.')
  await expect(said(page)).toHaveAttribute('data-voice', 'woke-owl')
  await page.getByTestId('voice-repeat').click()
  await expect(said(page)).toHaveAttribute('data-voice', 'wake-owl')

  // A new theme gives the instruction in its own words.
  await page.getByTestId('theme-menu').click()
  await page.getByTestId('game-theme-farm').click()
  await expect(said(page)).toHaveAttribute('data-voice', 'wake-piglet')

  // Voice off: nothing more is said, and there is nothing to repeat.
  await page.getByTestId('voice-toggle').click()
  await expect(page.getByTestId('voice-repeat')).toBeDisabled()
  await expect(owl).toHaveAttribute('data-awake', 'false') // the next sleepy one
  await owl.click({ force: true })
  await expect(page.getByTestId('feedback')).toHaveText('Two quick clicks wake the piglet.')
  await expect(said(page)).toHaveAttribute('data-voice', 'wake-piglet')
})

test('Spell the Word: says the word, names each letter, then the word again', async ({ page }) => {
  await page.goto('/')
  await openCard(page, 'spell')
  const game = page.getByTestId('spell-word')
  const word = (await game.getAttribute('data-word'))!
  await expect(said(page)).toHaveAttribute('data-voice', `spell-the-word word-${word}`)
  const wrong = word[0] === 'z' ? 'q' : 'z'
  await page.keyboard.press(wrong)
  await expect(page.getByTestId('feedback')).toHaveText(`That was ${wrong.toUpperCase()}. Look for ${word[0].toUpperCase()}.`)
  await expect(said(page)).toHaveAttribute('data-voice', `that-was letter-${wrong.toUpperCase()} look-for letter-${word[0].toUpperCase()}`)
  await page.keyboard.press(word[0])
  await expect(said(page)).toHaveAttribute('data-voice', `letter-${word[0].toUpperCase()}`)
  for (const ch of word.slice(1)) await page.keyboard.press(ch)
  await expect(said(page)).toHaveAttribute('data-voice', `letter-${word.at(-1)!.toUpperCase()} word-${word}`)
  // Then the next word on its own.
  await expect(game).toHaveAttribute('data-count', '1')
  await expect(said(page)).toHaveAttribute('data-voice', `word-${await game.getAttribute('data-word')}`)
})

test('Arrow Pick: asks for a picture, and asks for the next one after the comment', async ({ page }) => {
  await page.goto('/')
  await openCard(page, 'pick')
  const wanted = () => page.getByTestId('pick-prompt').getAttribute('data-prompt')
  const first = await wanted()
  await expect(said(page)).toHaveAttribute('data-voice', `use-arrows-enter find-the word-${first}`)
  const game = page.getByTestId('arrow-pick')
  const steps = Number(await game.getAttribute('data-target-col')) - Number(await game.getAttribute('data-col'))
  for (let i = 0; i < Math.abs(steps); i++) await page.keyboard.press(steps > 0 ? 'ArrowRight' : 'ArrowLeft')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('feedback')).toHaveText(`You picked the ${first}.`)
  await expect(said(page)).toHaveAttribute('data-voice', `you-picked-the word-${first}`)
  await expect(said(page)).toHaveAttribute('data-voice', `find-the word-${await wanted()}`)
})
