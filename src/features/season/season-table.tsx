import type { ReactNode } from 'react'

import { ListControl } from '@/components/my-list/list-control'
import { Cover } from '@/components/ui/cover'
import { TitleLink } from '@/components/ui/title-link'
import type { Anime } from '@/lib/anime'

import { shownGenres, type Sort, sortInfo } from './list'
import { SourceLinks } from './source-links'
import { type TagFilter, TagLinks } from './tag-links'

const EAGER_ROWS = 4

const members = new Intl.NumberFormat('en')

const COLUMNS = [
  { name: 'Title', width: 'w-[31%]' },
  { name: 'Format', width: 'w-[9%]' },
  { name: 'Release', width: 'w-[10%]' },
  { name: 'Episodes', width: 'w-[8%]' },
  { name: 'Studio', width: 'w-[11%]' },
  { name: 'Members', width: 'w-[8%] text-right' },
  { name: 'Status', width: 'w-[9%]' },
  { name: 'My list', width: 'w-[14%]' },
]

type CellProps = {
  children: ReactNode
  /** Second line, wide layout only. */
  note?: string | null | undefined
  /** Unit that replaces the column heading in the narrow layout. */
  unit?: string
}

// In the narrow layout a row reads as one line: "TV, 2 Oct 2026, 12 episodes, Studio, Airing". Unknown values drop out.
const Cell = ({ children, note, unit }: CellProps) => (
  <td
    data-empty={children ? undefined : ''}
    className="@max-wide:not-nth-last-2:after:content-[','] @max-wide:data-empty:hidden @wide:border-b @wide:border-line @wide:p-3"
  >
    {children || 'TBA'}
    {unit && <span className="@wide:hidden"> {unit}</span>}
    {note && <span className="hidden text-meta text-mute @wide:block">{note}</span>}
  </td>
)

const Row = ({ anime, eager, filter }: { anime: Anime; eager: boolean; filter: TagFilter }) => (
  <tr className="@max-wide:relative @max-wide:flex @max-wide:min-h-33 @max-wide:flex-wrap @max-wide:content-start @max-wide:gap-x-1 @max-wide:border-b @max-wide:border-line @max-wide:py-3.5 @max-wide:pl-21.5 @wide:hover:bg-card">
    <th scope="row" className="text-left font-medium @max-wide:contents @wide:border-b @wide:border-line @wide:p-3">
      <div className="@max-wide:contents @wide:flex @wide:items-center @wide:gap-4">
        <Cover
          cover={anime.cover}
          sizes="72px"
          eager={eager}
          className="h-21 w-15 @max-wide:absolute @max-wide:top-3.5 @max-wide:left-0 @max-wide:h-25.5 @max-wide:w-18"
        />
        <div className="min-w-0 @max-wide:contents @wide:flex @wide:flex-col @wide:gap-0.5">
          <TitleLink anime={anime} className="text-base @max-wide:w-full" />
          {anime.nativeTitle && (
            <span lang="ja" className="text-meta text-mute @max-wide:w-full">
              {anime.nativeTitle}
            </span>
          )}
          <span className="text-meta text-mute empty:hidden @max-wide:w-full">
            <TagLinks field="genre" values={shownGenres(anime.genres, filter.genre)} filter={filter} />
          </span>
          <SourceLinks anime={anime} />
        </div>
      </div>
    </th>
    <Cell note={anime.source}>{anime.format}</Cell>
    <Cell>{anime.release === 'TBA' ? null : anime.release}</Cell>
    <Cell note={anime.minutes ? `${anime.minutes} min` : null} unit={anime.episodes === 1 ? 'episode' : 'episodes'}>
      {anime.episodes}
    </Cell>
    <Cell>{anime.studios.length > 0 && <TagLinks field="studio" values={anime.studios} filter={filter} />}</Cell>
    <td className="hidden border-b border-line p-3 text-right tabular-nums @wide:table-cell">
      {members.format(anime.members)}
    </td>
    <Cell>{anime.status}</Cell>
    <td className="@max-wide:order-last @max-wide:w-44 @max-wide:pt-1 @wide:border-b @wide:border-line @wide:p-3">
      <ListControl anime={anime} />
    </td>
  </tr>
)

const ariaSort = (name: string, sort: Sort) => {
  const { column, descending } = sortInfo(sort)
  if (name !== column) return undefined
  return descending ? 'descending' : 'ascending'
}

type SeasonTableProps = { anime: Anime[]; label: string; sort: Sort; filter: TagFilter }

/** One table for every width: columns when there is room, stacked rows when there is not. */
export const SeasonTable = ({ anime, label, sort, filter }: SeasonTableProps) => (
  <table className="text-cell @max-wide:block @wide:w-full @wide:min-w-240 @wide:table-fixed @wide:border-separate @wide:border-spacing-0">
    <caption className="sr-only">{label}</caption>
    <thead className="hidden @wide:table-header-group">
      <tr>
        {COLUMNS.map(({ name, width }) => (
          <th
            key={name}
            scope="col"
            aria-sort={ariaSort(name, sort)}
            className={`border-b border-line p-3 text-left text-meta font-bold text-mute ${width}`}
          >
            {name}
          </th>
        ))}
      </tr>
    </thead>
    <tbody className="@max-wide:block">
      {anime.map((item, index) => (
        <Row key={item.id} anime={item} eager={index < EAGER_ROWS} filter={filter} />
      ))}
    </tbody>
  </table>
)
