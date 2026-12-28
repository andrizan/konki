import { type Cover as CoverData, coverSrcSet } from '@/lib/anilist/cover'

type CoverProps = {
  cover: CoverData
  /** Rendered width, in the syntax of the `sizes` attribute. */
  sizes: string
  /** Images visible without scrolling. Everything else loads when it gets close to the viewport. */
  eager: boolean
  className: string
}

/** Decorative: the title always sits next to it, so the alternative text stays empty. */
export const Cover = ({ cover, sizes, eager, className }: CoverProps) => (
  <img
    src={cover.medium}
    srcSet={coverSrcSet(cover)}
    sizes={sizes}
    alt=""
    width={230}
    height={322}
    loading={eager ? 'eager' : 'lazy'}
    decoding="async"
    className={`shrink-0 rounded-cover bg-cover-empty object-cover ${className}`}
    style={cover.color ? { backgroundColor: cover.color } : undefined}
  />
)
