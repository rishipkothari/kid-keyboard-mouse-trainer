import { expect, type Page } from '@playwright/test'

/**
 * After a success: if it finished level 1 or 2, the break screen is up; press its arrow to go on.
 * Call right after checking the score went up (the break appears in the same update).
 */
export async function continueIfBreak(page: Page) {
  const brk = page.getByTestId('level-break')
  if (await brk.count()) {
    await page.getByTestId('break-next').click({ force: true }) // it bobs, so it is never "stable"
    await expect(brk).toHaveCount(0)
  }
}

/** Clicks a game's home card, switching the home screen to its section (mouse or keyboard) first if needed. */
export async function openCard(page: Page, id: string) {
  const card = page.getByTestId(`card-${id}`)
  if ((await card.count()) === 0) {
    const shown = await page.getByTestId('game-grid').getAttribute('data-section')
    await page.getByTestId(shown === 'mouse' ? 'section-keyboard' : 'section-mouse').click()
  }
  await card.click()
}
