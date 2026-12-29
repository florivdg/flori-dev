import { getImage } from 'astro:assets'
import portrait from '../assets/images/flori.jpg'

/** A schema.org object, without its `@context`. */
export type StructuredData = { '@type': string } & Record<string, unknown>

export const profiles = {
  Mastodon: 'https://sueden.social/@florivdg',
  GitHub: 'https://github.com/florivdg',
  Bluesky: 'https://bsky.app/profile/flori.dev',
}

const name = 'Florian van der Galiën'

/** Points to me from other objects, without repeating everything about me. */
export const getAuthor = (site: URL): StructuredData => ({
  '@type': 'Person',
  '@id': new URL('/#flori', site).href,
  name,
  url: new URL('/about/', site).href,
})

export async function getPerson(site: URL): Promise<StructuredData> {
  const image = await getImage({
    src: portrait,
    width: 800,
    height: 800,
    fit: 'cover',
    format: 'jpg',
  })

  return {
    ...getAuthor(site),
    alternateName: 'Flori',
    image: new URL(image.src, site).href,
    jobTitle: 'Full Stack Developer',
    worksFor: {
      '@type': 'Organization',
      name: 'TMT',
      url: 'https://www.tmt.de',
    },
    homeLocation: { '@type': 'City', name: 'Bayreuth' },
    sameAs: Object.values(profiles),
  }
}
