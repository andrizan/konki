import { ListControl } from '@/components/my-list/list-control'
import { Cover } from '@/components/ui/cover'
import { TitleLink } from '@/components/ui/title-link'
import type { Anime } from '@/lib/anime'

import { type TagFilter, TagLinks } from './tag-links'

const EAGER_POSTERS = 5

export const SeasonPosters = ({ anime, filter }: { anime: Anime[]; filter: TagFilter }) => (
  // Safari drops list semantics when bullets are removed, hence the explicit role.
  <ul
    role="list" // oxlint-disable-line jsx-a11y/no-redundant-roles
    className="grid grid-cols-2 gap-x-5 gap-y-7 @wide:grid-cols-[repeat(auto-fill,minmax(14.375rem,1fr))]"
  >
    {anime.map((item, index) => (
      <li key={item.id} className="flex min-w-0 flex-col gap-2.5">
        <Cover
          cover={item.cover}
          sizes="(width < 47.5rem) 50vw, 16rem"
          eager={index < EAGER_POSTERS}
          className="aspect-3/4 h-auto w-full rounded-control!"
        />
        <TitleLink anime={item} />
        <p className="text-meta text-mute">
          {[item.format, item.release].filter(Boolean).join(', ')}
          <br />
          <TagLinks field="studio" values={item.studios} filter={filter} />
        </p>
        <div className="mt-auto">
          <ListControl anime={item} />
        </div>
      </li>
    ))}
  </ul>
)
