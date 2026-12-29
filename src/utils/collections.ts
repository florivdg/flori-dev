import { getCollection } from 'astro:content'
import type { CollectionEntry } from 'astro:content'

/** All published articles (drafts too during development), newest first. */
export const getReads = async () =>
  (
    await getCollection('reads', ({ data }) =>
      import.meta.env.PROD ? !data.draft : true,
    )
  ).sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime())

/** All photos, newest first. */
export const getPhotos = async () =>
  (await getCollection('grid')).sort(
    (a, b) =>
      b.data.date.getTime() - a.data.date.getTime() || b.id.localeCompare(a.id),
  )

/**
 * The three articles that share the most tags with this one. Articles with the
 * same number of shared tags stay in the given order.
 */
export function getRelated(
  entry: CollectionEntry<'reads'>,
  others: CollectionEntry<'reads'>[],
) {
  /// Some tags are written in different ways ("AI", "ai").
  const tagsOf = ({ data }: CollectionEntry<'reads'>) =>
    new Set(data.tags.map((tag) => tag.toLowerCase()))
  const tags = tagsOf(entry)
  const shared = (other: CollectionEntry<'reads'>) =>
    tagsOf(other).intersection(tags).size

  return others.toSorted((a, b) => shared(b) - shared(a)).slice(0, 3)
}
