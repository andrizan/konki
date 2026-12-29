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

/** Pages from the top down, ending with the current one. */
export const breadcrumbJsonLd = (home: URL, ...pages: { name: string; url: URL }[]): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: SITE_NAME, url: home }, ...pages].map(({ name, url }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: url.href,
  })),
})

/** Safe to place inside a script element: "<" can no longer close the tag. */
export const serializeJsonLd = (data: JsonLd) => JSON.stringify(data).replaceAll('<', String.raw`\u003c`)
