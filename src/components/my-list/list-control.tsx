import { useEffect, useRef } from 'react'

import { button } from '@/components/ui/styles'
import type { Anime } from '@/lib/anime'
import { statusName, toPlanned, withStatus } from '@/lib/list'

import { StatusSelect } from './list-select'
import { useMyList } from './my-list-provider'

/** Adds a title to the list, or changes the status of one that is already there. */
export function ListControl({ anime }: { anime: Anime }) {
  const { signedIn, userName, state, store } = useMyList()
  const selectRef = useRef<HTMLSelectElement>(null)
  const justAdded = useRef(false)

  // The select takes the place of the pressed button, so it also takes over the focus.
  useEffect(() => {
    if (!justAdded.current) return
    justAdded.current = false
    selectRef.current?.focus()
  })

  const { malId, title } = anime
  if (malId === null) return null

  if (!signedIn) {
    return (
      // The server renders this for everyone. Logged-in people never see it: their list is about to load.
      <a href="/my-list" rel="nofollow" className={`${button} w-full px-2! signed-in:invisible`}>
        Add to list
        <span className="sr-only">: {title}</span>
      </a>
    )
  }
  if (userName === null) return <span className="block h-control" />

  const entry = state.entries.get(malId)
  if (entry) {
    return (
      <StatusSelect
        ref={selectRef}
        title={title}
        status={entry.status}
        onChange={(status) => store.change(malId, withStatus(entry, status), `Moved to ${statusName(status)}`)}
        className="w-full"
      />
    )
  }
  return (
    <button
      type="button"
      className={`${button} w-full px-2!`}
      onClick={() => {
        justAdded.current = true
        store.change(malId, toPlanned(malId, anime), 'Added to Plan to watch')
      }}
    >
      Add to list
      <span className="sr-only">: {title}</span>
    </button>
  )
}
