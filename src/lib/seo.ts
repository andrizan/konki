const SITE_NAME = 'Konki'

export type JsonLd = Record<string, unknown>

/** Google reads the name shown above search results from this block on the home page. */
export const websiteJsonLd = (home: URL): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  alternateName: ['今期', 'Konki Anime'],
  url: home.href,
})

export const breadcrumbJsonLd = (home: URL, page: { name: string; url: URL }): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: SITE_NAME, item: home.href },
    { '@type': 'ListItem', position: 2, name: page.name, item: page.url.href },
  ],
})

/** Safe to place inside a script element: "<" can no longer close the tag. */
export const serializeJsonLd = (data: JsonLd) => JSON.stringify(data).replaceAll('<', String.raw`\u003c`)
