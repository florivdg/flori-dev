interface HeadMetadata {
  title: string
  description: string
}

interface OpenGraphData {
  title?: string
  description?: string
  type: 'website' | 'article' | 'profile'
  image?: ImageMetadata
}

export interface SEOData {
  head: HeadMetadata
  og: OpenGraphData
}
