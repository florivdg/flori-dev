import type { Page } from '@playwright/test'
import { expect, test } from './helpers/test'

/** Where the drift has moved Clawd, once it has come to rest. */
const drift = (page: Page) =>
  page.locator('[data-stickers] > :last-child').evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished))
    const [x = 0, y = 0] = getComputedStyle(el)
      .translate.split(' ')
      .map(parseFloat)
    return { x: x || 0, y }
  })

/** Move the pointer to the "Hello" headline, below and left of the stickers. */
const pointAtHeadline = async (page: Page) => {
  await page.goto('/')
  await page.getByRole('heading', { level: 1 }).hover()
}

test('the stickers lean toward the pointer and settle again', async ({
  page,
}) => {
  await pointAtHeadline(page)
  const stickers = page.locator('[data-stickers]')
  await expect(stickers).toHaveAttribute('style', /--look-x/)
  const { x, y } = await drift(page)
  expect(x).toBeLessThan(-1)
  expect(y).toBeGreaterThan(1)
  expect(Math.hypot(x, y)).toBeLessThanOrEqual(6.01)

  await page.getByRole('contentinfo').hover()
  await expect(stickers).not.toHaveAttribute('style', /--look-x/)
  expect(await drift(page)).toEqual({ x: 0, y: 0 })
})

test('the stickers stay still under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await pointAtHeadline(page)
  await expect(page.locator('[data-stickers]')).not.toHaveAttribute(
    'style',
    /--look-x/,
  )
  expect(await drift(page)).toEqual({ x: 0, y: 0 })
})
