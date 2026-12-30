import type { Page } from '@playwright/test'
import sharp from 'sharp'
import { expect, test } from './helpers/test'
import { firstGridDetail, gotoRoute, ROUTES } from './helpers/routes'

/** The schema.org objects of a page. */
const graph = async (page: Page): Promise<Record<string, unknown>[]> => {
  const json = await page
    .locator('script[type="application/ld+json"]')
    .textContent()
  return JSON.parse(json!)['@graph']
}

const meta = (page: Page, name: string) =>
  page.locator(`meta[name="${name}"], meta[property="${name}"]`)

for (const route of ROUTES) {
  test(`${route.name}: one complete set of metadata`, async ({ page }) => {
    await gotoRoute(page, { ...route, ready: undefined })
    await expect(meta(page, 'description')).toHaveAttribute('content', /.{30}/)
    await expect(meta(page, 'og:image:alt')).toHaveAttribute('content', /.+/)
    await expect(meta(page, 'twitter:card')).toHaveAttribute(
      'content',
      'summary_large_image',
    )
    await expect(meta(page, 'robots')).toHaveAttribute(
      'content',
      route.unlisted ? 'noindex' : 'max-image-preview:large',
    )
  })
}

test('every page has a share image of its own', async ({ page, request }) => {
  const images = new Set<string>()
  for (const route of ROUTES) {
    await gotoRoute(page, { ...route, ready: undefined })
    const url = await meta(page, 'og:image').getAttribute('content')
    images.add(url!)

    const image = await request.get(new URL(url!).pathname)
    expect(image.ok(), url!).toBe(true)
    const { width, height } = await sharp(await image.body()).metadata()
    expect({ width, height }).toEqual({ width: 1200, height: 630 })
  }
  expect(images.size).toBe(ROUTES.length)
})

test('home describes the site and its author', async ({ page }) => {
  await page.goto('/')
  const types = (await graph(page)).map((item) => item['@type'])
  expect(types).toEqual(['WebSite', 'Person'])
})

test('about is a profile page', async ({ page }) => {
  await page.goto('/about/')
  const [profile] = await graph(page)
  expect(profile).toMatchObject({
    '@type': 'ProfilePage',
    mainEntity: { '@type': 'Person', name: 'Florian van der Galiën' },
  })
})

test('an article is a dated blog posting', async ({ page }) => {
  await page.goto('/reads/hill-climbing/')
  const [posting] = await graph(page)
  expect(posting).toMatchObject({
    '@type': 'BlogPosting',
    headline: 'Hill Climbing',
    datePublished: '2026-11-09T00:00:00.000Z',
    author: { '@type': 'Person', name: 'Florian van der Galiën' },
  })
  await expect(meta(page, 'article:published_time')).toHaveAttribute(
    'content',
    '2026-11-09T00:00:00.000Z',
  )
})

test('a photo has a short description', async ({ page }) => {
  await page.goto(await firstGridDetail(page))
  await expect(meta(page, 'description')).toHaveAttribute(
    'content',
    /^Photo by Florian van der Galiën.{10,130}$/,
  )
})

test('the RSS feed lists the articles', async ({ page, request }) => {
  await page.goto('/reads/')
  const href = await page
    .locator('link[type="application/rss+xml"]')
    .getAttribute('href')
  const feed = await request.get(href!)
  expect(feed.ok()).toBe(true)
  expect(await feed.text()).toContain('/reads/hill-climbing/</link>')
})

test('an article leads to others on the same topic', async ({ page }) => {
  await page.goto('/reads/docker-secrets/')
  const more = page.getByRole('region', { name: 'Keep reading' })
  await expect(more.getByRole('listitem')).toHaveCount(3)
  for (const row of await more.getByRole('listitem').all()) {
    await expect(row).toHaveAttribute('data-tags', /"docker"/)
  }
})
