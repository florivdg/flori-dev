import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { getReads } from '../utils/collections'

export async function GET(context: APIContext) {
  const reads = await getReads()

  return rss({
    title: 'flori.dev',
    description:
      'Articles by Florian van der Galiën on web development and coding agents.',
    site: context.site!,
    customData: '<language>en</language>',
    items: reads.map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.pubDate,
      categories: data.tags,
      link: `/reads/${id}/`,
    })),
  })
}
