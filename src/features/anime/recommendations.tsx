import { Cover } from '@/components/ui/cover'
import { sectionTitle } from '@/components/ui/styles'
import { TitleLink } from '@/components/ui/title-link'
import type { Recommendation } from '@/lib/anilist/anime-extras'

export const Recommendations = ({ anime }: { anime: Recommendation[] }) => (
  <section aria-labelledby="recommendations">
    <h2 id="recommendations" className={`${sectionTitle} mb-3.5`}>
      Recommended by AniList users
    </h2>
    {/* Safari drops list semantics when bullets are removed, hence the explicit role. */}
    <ul
      role="list" // oxlint-disable-line jsx-a11y/no-redundant-roles
      className="grid grid-cols-3 gap-x-3 gap-y-5 @wide:grid-cols-6 @wide:gap-x-5"
    >
      {anime.map(({ malId, title, cover, info }) => (
        <li key={malId} className="flex min-w-0 flex-col gap-2">
          <Cover
            cover={cover}
            sizes="(width < 47.5rem) 33vw, 200px"
            eager={false}
            className="aspect-3/4 h-auto w-full rounded-control!"
          />
          <TitleLink anime={{ malId, anilistId: null, title }} className="text-cell" />
          <span className="text-meta text-mute">{info}</span>
        </li>
      ))}
    </ul>
  </section>
)
