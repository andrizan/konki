import type { Cover } from '@/lib/anime'

export type CoverImage = { medium: string; large: string; extraLarge: string; color: string | null }

export const COVER_FIELDS = 'coverImage { medium large extraLarge color }'

/** The widths are the ones AniList uses for its three sizes. */
export const toCover = ({ medium, large, extraLarge, color }: CoverImage): Cover => ({
  src: large,
  srcSet: `${medium} 100w, ${large} 230w, ${extraLarge} 460w`,
  color,
})
