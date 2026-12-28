const LABELS: Record<string, string> = {
  TV: 'TV',
  TV_SHORT: 'TV short',
  OVA: 'OVA',
  ONA: 'ONA',
  RELEASING: 'Airing',
  NOT_YET_RELEASED: 'Not yet aired',
  HIATUS: 'On hiatus',
}

/** Turns an AniList enum into text, for example LIGHT_NOVEL into "Light novel". */
export function enumLabel(value: string | null): string | null {
  if (!value) return null
  const words = value.toLowerCase().replaceAll('_', ' ')
  return LABELS[value] ?? words.charAt(0).toUpperCase() + words.slice(1)
}

export const malUrl = (id: number) => `https://myanimelist.net/anime/${id}`

export const anilistUrl = (id: number) => `https://anilist.co/anime/${id}`
