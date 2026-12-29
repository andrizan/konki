import { ListControl } from '@/components/my-list/list-control'
import { Cover } from '@/components/ui/cover'
import { sectionTitle } from '@/components/ui/styles'
import { TitleLink } from '@/components/ui/title-link'
import type { RelatedAnime } from '@/lib/anime-detail'

import { useMore } from './use-more'

const SHOWN = 6

const row =
  'grid gap-x-3.5 gap-y-1 border-b border-line py-3 @max-wide:grid-cols-[4.5rem_minmax(0,1fr)] @wide:grid-cols-[5.5rem_3.75rem_minmax(0,1fr)_8.125rem_9.375rem] @wide:items-center @desk:grid-cols-[5.5rem_3.75rem_minmax(0,1fr)_11.25rem_10rem] @desk:gap-x-5'

export function Related({ related }: { related: RelatedAnime[] }) {
  const { shown, more } = useMore(related, SHOWN, 'related titles')
  return (
    <section aria-labelledby="related">
      <h2 id="related" className={`${sectionTitle} mb-2.5`}>
        Related
      </h2>
      {/* Safari drops list semantics when bullets are removed, hence the explicit role. */}
      {/* oxlint-disable-next-line jsx-a11y/no-redundant-roles */}
      <ul role="list" className="border-t border-line">
        {shown.map((anime) => (
          <li key={anime.malId} className={row}>
            <Cover
              cover={anime.cover}
              sizes="72px"
              eager={false}
              className="h-25.5 w-18 @max-wide:row-span-4 @wide:h-21 @wide:w-15"
            />
            <p className="text-mute @max-wide:text-[0.875rem] @wide:-order-1">{anime.relation}</p>
            <div className="flex min-w-0 flex-col gap-0.5">
              <TitleLink anime={{ ...anime, anilistId: null }} />
              {anime.nativeTitle && (
                <span lang="ja" className="text-meta text-mute">
                  {anime.nativeTitle}
                </span>
              )}
            </div>
            <p className="leading-snug @max-wide:text-[0.875rem]">
              {anime.format}
              {anime.episodes !== null && anime.episodes > 1 && `, ${anime.episodes} episodes`}
              {anime.season && (
                <>
                  <span className="@wide:hidden">, </span>
                  <span className="@wide:block @wide:text-meta @wide:text-mute">{anime.season}</span>
                </>
              )}
            </p>
            <div className="@max-wide:w-40 @max-wide:pt-1">
              <ListControl anime={anime} />
            </div>
          </li>
        ))}
      </ul>
      {more}
    </section>
  )
}
