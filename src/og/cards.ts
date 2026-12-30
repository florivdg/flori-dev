import type { CollectionEntry } from 'astro:content'
import { getPhotos, getReads } from '../utils/collections'
import { formatMonth } from '../utils/formatters'

/** What the share image of a page shows. */
export interface Card {
  title: string
  /** A lighter word above the title, struck through. */
  struck?: string
  text: string
  tone: 'flip' | 'lavender'
  /** One picture or three, as paths from the project root. */
  pictures?: string[]
  /** One, three or four stickers instead of a picture, as paths, too. */
  stickers?: string[]
}

const images = 'src/assets/images'
const stickers = 'src/assets/stickers'
const logos = ['vue', 'astro', 'clawd'].map((name) => `${stickers}/${name}.svg`)

/** Pictures are cropped around their centre, except where that cuts too much. */
export const focus: Record<string, 'left' | 'right' | 'top' | 'bottom'> = {
  'hill-climbing.jpg': 'left',
  '2R9A0774.jpg': 'bottom',
}

/** The pages that are not made from a collection. */
const pages: Record<string, Card> = {
  '/': {
    title: 'Hello, I\u00A0am\u00A0Flori.',
    text: 'As a web developer I do a Vue things.',
    tone: 'flip',
    stickers: [...logos, `${stickers}/peace.svg`],
  },
  '/about/': {
    title: 'About me',
    text: 'Full stack developer in Bayreuth, husband and father of two',
    tone: 'lavender',
    pictures: [`${images}/flori.jpg`],
  },
  '/grid/': {
    title: 'Grid',
    struck: 'Photos',
    text: "This is not artificial. It's photography!",
    tone: 'lavender',
    /// Picked by hand: the newest three can look alike.
    pictures: ['2R9A1438', 'L1010539', '2R9A4894'].map(
      (id) => `src/content/grid/${id}.jpg`,
    ),
  },
  '/uses/': {
    title: 'Uses',
    text: 'My hardware, software and desk setup',
    tone: 'lavender',
    pictures: [`${images}/coding_by_day.svg`],
  },
  '/uses/browserstats/': {
    title: 'Browser Usage Stats',
    text: 'The browsers and machines I actually use',
    tone: 'lavender',
    stickers: [
      'com.apple.Safari',
      'org.mozilla.firefox',
      'com.google.Chrome',
    ].map((id) => `public/icons/${id}.svg`),
  },
  '/imprint/': {
    title: 'Imprint',
    text: 'Who is behind flori.dev',
    tone: 'lavender',
    stickers: [`${stickers}/mail.svg`],
  },
  '/privacy-policy/': {
    title: 'Privacy Policy',
    text: 'What happens to your data on flori.dev',
    tone: 'lavender',
    stickers: [`${stickers}/lock.svg`],
  },
  '/404/': {
    title: 'Lost? So\u00A0are\u00A0we.',
    text: 'There is no page at this address',
    tone: 'lavender',
    pictures: [`${images}/not_found_day.svg`],
  },
}

/**
 * The file behind an imported image. Astro sets `fsPath` on every import, but
 * leaves it out of the type.
 */
function getFile(image: ImageMetadata): string {
  const { fsPath } = image as ImageMetadata & { fsPath?: string }
  if (!fsPath) throw new Error(`No file known for the image ${image.src}`)
  return fsPath
}

/** The fonts of the cards have no emojis. */
const withoutEmojis = (title: string) =>
  title.replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu, '')

const getReadCard = ({ data }: CollectionEntry<'reads'>): Card => ({
  title: withoutEmojis(data.title),
  text: data.tags.slice(0, 3).join(' · '),
  tone: 'flip',
  ...(data.image
    ? { pictures: [getFile(data.image.src)] }
    : { stickers: logos }),
})

const getPhotoCard = ({ data }: CollectionEntry<'grid'>): Card => ({
  title: withoutEmojis(data.title),
  text: [data.location, formatMonth(data.date)].filter(Boolean).join(', '),
  tone: 'flip',
  pictures: [getFile(data.image)],
})

/**
 * The card of every page, by its path. Articles and photos get theirs from
 * their own data; a new page needs an entry in the list above.
 */
export async function getCards(): Promise<Map<string, Card>> {
  const reads = await getReads()
  const photos = await getPhotos()

  return new Map([
    ...Object.entries(pages),
    [
      '/reads/',
      {
        title: 'Reads',
        struck: 'Blog',
        text: "This is not a blog. It's documentation!",
        tone: 'lavender',
        pictures: reads
          .flatMap(({ data }) => (data.image ? [getFile(data.image.src)] : []))
          .slice(0, 3),
      },
    ],
    ...reads.map(
      (entry) => [`/reads/${entry.id}/`, getReadCard(entry)] as const,
    ),
    ...photos.map(
      (entry) => [`/grid/${entry.id}/`, getPhotoCard(entry)] as const,
    ),
  ])
}

/** Where the share image of a page lives: `/reads/` becomes `/og/reads.jpg`. */
export const getCardUrl = (path: string) =>
  `/og/${path === '/' ? 'home' : path.slice(1, -1)}.jpg`
