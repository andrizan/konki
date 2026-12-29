import { Fragment, type MouseEvent } from 'react'

import { inlineLink } from '@/components/ui/styles'
import { isPlainClick, searchWith } from '@/lib/use-url-params'

export type TagField = 'genre' | 'studio'

/** What a row needs to turn its genres and studios into filters. */
export type TagFilter = {
  params: URLSearchParams
  genre: string | null
  studio: string | null
  onPick: (field: TagField, value: string) => void
}

type TagLinksProps = { field: TagField; values: string[]; filter: TagFilter }

/** Real links, so a filtered list can open in a new tab. A plain click filters the list in place. */
export const TagLinks = ({ field, values, filter }: TagLinksProps) =>
  values.map((value, index) => (
    <Fragment key={value}>
      {index > 0 && ', '}
      <a
        href={searchWith(filter.params, { [field]: value, page: null })}
        rel="nofollow"
        aria-current={filter[field] === value ? 'true' : undefined}
        className={`${inlineLink} aria-[current]:font-bold aria-[current]:text-ink @max-wide:inline-block @max-wide:min-h-6`}
        onClick={(event: MouseEvent) => {
          if (!isPlainClick(event)) return
          event.preventDefault()
          filter.onPick(field, value)
        }}
      >
        {value}
      </a>
    </Fragment>
  ))
