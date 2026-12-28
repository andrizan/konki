import { Search } from 'lucide-react'

import { SegmentedControl } from '@/components/ui/segmented-control'
import { field } from '@/components/ui/styles'
import { setUrlParams } from '@/lib/use-url-params'

import {
  DEFAULT_PAGE_SIZE,
  DEFAULT_SORT,
  type Filters,
  PAGE_SIZES,
  type Sort,
  sortInfo,
  SORTS,
  type View,
} from './list'

const VIEWS = [
  { value: 'list', label: 'List' },
  { value: 'posters', label: 'Posters' },
] as const

type SelectProps = {
  label: string
  /** URL parameter that holds the choice. It is left out for the default choice. */
  param: string
  value: string
  defaultValue: string
  options: readonly { value: string; label: string }[]
  className?: string
}

const Select = ({ label, param, value, defaultValue, options, className = '' }: SelectProps) => (
  <label className={`flex gap-x-2.5 gap-y-1 text-mute @max-wide:flex-col @wide:items-center ${className}`}>
    {label}
    <select
      value={value}
      onChange={({ target }) =>
        setUrlParams({ [param]: target.value === defaultValue ? null : target.value, page: null }, 'replace')
      }
      className={field}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
)

const ALL = { value: '', label: 'All' }

const withAll = (values: string[]) => [ALL, ...values.map((value) => ({ value, label: value }))]

const SIZES = PAGE_SIZES.map((size) => ({ value: String(size), label: String(size) }))

type SeasonToolbarProps = {
  filters: Filters
  /** Values that occur in this season. */
  formats: string[]
  statuses: string[]
  sort: Sort
  view: View
  size: number
  /** Null until the titles are loaded. */
  total: number | null
}

export const SeasonToolbar = ({ filters, formats, statuses, sort, view, size, total }: SeasonToolbarProps) => (
  <search className="flex flex-wrap items-end gap-3">
    <label className="relative max-w-105 flex-[1_1_16rem]">
      <span className="sr-only">Search anime</span>
      <Search aria-hidden="true" size={20} className="absolute top-3 left-3.5" />
      <input
        type="search"
        value={filters.query}
        placeholder="Title, genre, or studio"
        onChange={(event) => setUrlParams({ q: event.target.value, page: null }, 'replace')}
        className={`${field} w-full pl-11! placeholder:text-mute`}
      />
    </label>
    <Select
      label="Format"
      param="format"
      value={filters.format ?? ALL.value}
      defaultValue={ALL.value}
      options={withAll(formats)}
      className="@max-wide:flex-[1_1_40%]"
    />
    <Select
      label="Status"
      param="status"
      value={filters.status ?? ALL.value}
      defaultValue={ALL.value}
      options={withAll(statuses)}
      className="@max-wide:flex-[1_1_40%]"
    />
    <Select
      label="Sort"
      param="sort"
      value={sort}
      defaultValue={DEFAULT_SORT}
      options={SORTS}
      className="@max-wide:w-full"
    />
    <SegmentedControl
      label="View"
      options={VIEWS}
      value={view}
      onChange={(next) => setUrlParams({ view: next === 'list' ? null : next }, 'replace')}
    />
    <Select label="Show" param="size" value={String(size)} defaultValue={String(DEFAULT_PAGE_SIZE)} options={SIZES} />
    <output className="ml-auto flex h-control items-center text-mute">
      {total !== null && (
        <>
          {`${total} ${total === 1 ? 'title' : 'titles'}`}
          <span className="sr-only">, sorted by {sortInfo(sort).label}</span>
        </>
      )}
    </output>
  </search>
)
