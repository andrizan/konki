export type Cover = { small: string; medium: string; large: string; color: string | null }

export type CoverImage = { medium: string; large: string; extraLarge: string; color: string | null }

export const COVER_FIELDS = 'coverImage { medium large extraLarge color }'

export const toCover = ({ medium, large, extraLarge, color }: CoverImage): Cover => ({
  small: medium,
  medium: large,
  large: extraLarge,
  color,
})

/** Lets the browser pick a file. The widths are the ones AniList uses for its three sizes. */
export const coverSrcSet = ({ small, medium, large }: Cover) => `${small} 100w, ${medium} 230w, ${large} 460w`
