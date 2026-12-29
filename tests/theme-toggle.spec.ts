import { expect, test, type Page } from '@playwright/test'
import { firstGridDetail } from './helpers/routes'
import { blockVanDerHub } from './helpers/van-der-hub'

/**
 * The theme toggle in the header. The system's theme is the default; the only
 * thing ever stored is a deviation from it.
 */

const toDark = (page: Page) =>
  page.getByRole('button', { name: 'Switch to dark theme' })
const toLight = (page: Page) =>
  page.getByRole('button', { name: 'Switch to light theme' })

const PEACH = 'rgb(243, 226, 212)'
const RAVEN = 'rgb(23, 49, 62)'
const body = (page: Page) => page.locator('body')
const stored = (page: Page) =>
  page.evaluate(() => localStorage.getItem('color-scheme'))

test.beforeEach(({ page }) => blockVanDerHub(page))

test('follows the system until the visitor decides', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await expect(body(page)).toHaveCSS('background-color', PEACH)
  await expect(toDark(page)).toBeVisible()

  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(body(page)).toHaveCSS('background-color', RAVEN)
  await expect(toLight(page)).toBeVisible()
  expect(await stored(page)).toBeNull()
})

for (const system of ['light', 'dark'] as const) {
  const [other, own] = system === 'light' ? [RAVEN, PEACH] : [PEACH, RAVEN]

  test(`overrides a ${system} system on every page, and lets go again`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: system })
    await page.goto('/')
    await (system === 'light' ? toDark(page) : toLight(page)).click()
    await expect(body(page)).toHaveCSS('background-color', other)

    await page.goto('/about/')
    await expect(body(page)).toHaveCSS('background-color', other)

    await (system === 'light' ? toLight(page) : toDark(page)).click()
    await expect(body(page)).toHaveCSS('background-color', own)
    expect(await stored(page)).toBeNull()
  })
}

test('keeps an override when the system happens to catch up', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await toDark(page).click()
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(body(page)).toHaveCSS('background-color', RAVEN)
})

test('takes the browser bar and the picture on /uses/ along', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/uses/')
  const cover = page.locator('main picture img').first()
  await expect(cover).toHaveJSProperty('complete', true)
  const day = await cover.evaluate((img: HTMLImageElement) => img.currentSrc)

  await toDark(page).click()
  await expect
    .poll(() => cover.evaluate((img: HTMLImageElement) => img.currentSrc))
    .not.toBe(day)
  expect(
    await page.evaluate(
      () =>
        [
          ...document.querySelectorAll<HTMLMetaElement>(
            'meta[name="theme-color"]',
          ),
        ].find((meta) => matchMedia(meta.media).matches)?.content,
    ),
  ).toBe('#17313e')
})

test('photo pages stay dark for visitors who chose light', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  const photo = await firstGridDetail(page)
  await toLight(page).click()
  await page.goto(photo)
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).colorScheme,
    ),
  ).toBe('dark')
})
