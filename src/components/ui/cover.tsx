import type { Cover as CoverData } from '@/lib/anime'

type CoverProps = {
  cover: CoverData
  /** Rendered width, in the syntax of the `sizes` attribute. */
  sizes: string
  /** Images visible without scrolling. Everything else loads when it gets close to the viewport. */
  eager: boolean
  /** For the one image that matters most on a page. */
  priority?: boolean
  className: string
}

/** Decorative: the title always sits next to it, so the alternative text stays empty. */
export const Cover = ({ cover, sizes, eager, priority = false, className }: CoverProps) => (
  <img
    src={cover.src}
    srcSet={cover.srcSet}
    sizes={sizes}
    alt=""
    width={230}
    height={322}
    loading={eager ? 'eager' : 'lazy'}
    fetchPriority={priority ? 'high' : undefined}
    decoding="async"
    className={`shrink-0 rounded-cover bg-cover-empty object-cover ${className}`}
    style={cover.color ? { backgroundColor: cover.color } : undefined}
  />
)
