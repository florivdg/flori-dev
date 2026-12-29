import type { StructuredData } from '../utils/structuredData'

interface HeadMetadata {
  title: string
  description: string
}

interface OpenGraphData {
  title?: string
  description?: string
  type: 'website' | 'article' | 'profile'
  /** The path of the page whose share image to use, if not this one's. */
  card?: string
}

interface ArticleMetadata {
  published: Date
  modified?: Date
  tags: string[]
  image?: ImageMetadata
}

export interface SEOData {
  head: HeadMetadata
  og: OpenGraphData
  /** Only for articles: adds the dates, the tags and a `BlogPosting`. */
  article?: ArticleMetadata
  /** More schema.org objects for this page. */
  structuredData?: StructuredData[]
  /** Keep the page out of search results. */
  noindex?: boolean
}
