import { readdirSync, readFileSync } from 'node:fs'
import { parseFrontmatter } from '@astrojs/markdown-remark'
import type { SitemapItem } from '@astrojs/sitemap'

const reads = new URL('../content/reads/', import.meta.url)

/**
 * The day each article last changed, by its path. The config can't use content
 * collections yet, so this reads the frontmatter itself.
 */
const lastmod = new Map<string, string>()
for (const file of readdirSync(reads)) {
  if (!/^[^_].*\.mdx?$/.test(file)) continue
  const { frontmatter } = parseFrontmatter(
    readFileSync(new URL(file, reads), 'utf8'),
  )
  if (frontmatter.draft) continue
  const date = new Date(frontmatter.updatedDate ?? frontmatter.pubDate)
  lastmod.set(`/reads/${file.replace(/\.mdx?$/, '')}/`, date.toISOString())
}

/** The list changes with its newest article. */
const newest = [...lastmod.values()].toSorted().at(-1)
if (newest) lastmod.set('/reads/', newest)

/** Adds the date to an article in the sitemap. */
export default function sitemapLastmod(item: SitemapItem): SitemapItem {
  return { ...item, lastmod: lastmod.get(new URL(item.url).pathname) }
}
