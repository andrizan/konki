import type { MouseEvent } from 'react'

import { button } from '@/components/ui/styles'
import { searchWith } from '@/lib/use-url-params'

type PaginationProps = {
  params: URLSearchParams
  page: number
  pageCount: number
  onSelect: (page: number) => void
}

/** Real links, so search engines and "open in new tab" reach every page. A plain click swaps the list in place. */
export function Pagination({ params, page, pageCount, onSelect }: PaginationProps) {
  const link = (label: string, target: number, rel: string) => {
    if (target < 1 || target > pageCount) return <span className="w-28" />
    return (
      <a
        href={searchWith(params, { page: target === 1 ? null : target }) || '?'}
        rel={rel}
        className={`${button} w-28`}
        onClick={(event: MouseEvent) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          onSelect(target)
        }}
      >
        {label}
      </a>
    )
  }

  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-4 pt-3">
      {link('Previous', page - 1, 'prev')}
      <output>
        Page {page} of {pageCount}
      </output>
      {link('Next', page + 1, 'next')}
    </nav>
  )
}
