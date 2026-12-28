import { Search } from 'lucide-react'

import { SegmentedControl } from '@/components/ui/segmented-control'
import { field } from '@/components/ui/styles'
import { setUrlParams } from '@/lib/use-url-params'

import { DEFAULT_PAGE_SIZE, PAGE_SIZES, type View } from './list'

const VIEWS = [
  { value: 'list', label: 'List' },
  { value: 'posters', label: 'Posters' },
] as const

type SeasonToolbarProps = {
  query: string
  view: View
  size: number
  /** Null until the titles are loaded. */
  total: number | null
}

export const SeasonToolbar = ({ query, view, size, total }: SeasonToolbarProps) => (
  <search className="flex flex-wrap items-center gap-3">
    <label className="relative max-w-105 flex-[1_1_16rem]">
      <span className="sr-only">Search anime</span>
      <Search aria-hidden="true" size={20} className="absolute top-3 left-3.5" />
      <input
        type="search"
        value={query}
        placeholder="Title, genre, or studio"
        onChange={(event) => setUrlParams({ q: event.target.value, page: null }, 'replace')}
        className={`${field} w-full pl-11! placeholder:text-mute`}
      />
    </label>
    <SegmentedControl
      label="View"
      options={VIEWS}
      value={view}
      onChange={(next) => setUrlParams({ view: next === 'list' ? null : next }, 'replace')}
    />
    <label className="flex items-center gap-2.5 text-mute">
      Show
      <select
        value={size}
        onChange={(event) => {
          const next = Number(event.target.value)
          setUrlParams({ size: next === DEFAULT_PAGE_SIZE ? null : next, page: null }, 'replace')
        }}
        className={field}
      >
        {PAGE_SIZES.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
    <output className="ml-auto text-mute">{total !== null && `${total} ${total === 1 ? 'title' : 'titles'}`}</output>
  </search>
)
