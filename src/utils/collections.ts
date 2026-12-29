import { getCollection } from 'astro:content'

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
