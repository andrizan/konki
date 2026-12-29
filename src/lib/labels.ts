const LABELS: Record<string, string> = {
  TV: 'TV',
  TV_SHORT: 'TV short',
  TV_SPECIAL: 'TV special',
  OVA: 'OVA',
  ONA: 'ONA',
  PV: 'PV',
  CM: 'CM',
  '4_KOMA_MANGA': '4-koma manga',
  RELEASING: 'Airing',
  CURRENTLY_AIRING: 'Airing',
  FINISHED_AIRING: 'Finished',
  NOT_YET_RELEASED: 'Not yet aired',
  HIATUS: 'On hiatus',
}

/** Turns an API value into text, for example LIGHT_NOVEL (AniList) or light_novel (MyAnimeList) into "Light novel". */
export function enumLabel(value: string | null | undefined): string | null {
  if (!value) return null
  const words = value.toLowerCase().replaceAll('_', ' ')
  return LABELS[value.toUpperCase()] ?? words.charAt(0).toUpperCase() + words.slice(1)
}
