import { useEffect, useRef } from 'react'

import { ListControl } from '@/components/my-list/list-control'
import { ListSelect } from '@/components/my-list/list-select'
import { useMyList } from '@/components/my-list/my-list-provider'
import { button } from '@/components/ui/styles'
import type { AnimeDetail } from '@/lib/anime-detail'
import { SCORES } from '@/lib/list'

/** Status, score, and removal of the title this page is about. */
export function ListPanel({ anime }: { anime: AnimeDetail }) {
  const { state, store, undoRef } = useMyList()
  const justRemoved = useRef(false)
  const entry = state.entries.get(anime.malId)

  // The pressed button is gone, so the focus moves to the one that brings the title back.
  useEffect(() => {
    if (!justRemoved.current) return
    justRemoved.current = false
    undoRef.current?.focus()
  })

  return (
    <section aria-label="My list" className="flex min-h-control flex-wrap items-center gap-3 @max-wide:gap-1.5">
      <div className={entry ? 'w-40 @max-wide:max-w-42.5 @max-wide:flex-[1_1_8rem]' : ''}>
        <ListControl anime={anime} prominent />
      </div>
      {entry && (
        <>
          <ListSelect
            label={`My score for ${anime.title}`}
            value={entry.score}
            onChange={(value) => store.change(entry.malId, { ...entry, score: Number(value) }, 'Score saved')}
          >
            <option value={0}>No score</option>
            {SCORES.map((score) => (
              <option key={score} value={score}>
                Score {score}
              </option>
            ))}
          </ListSelect>
          <button
            type="button"
            className={`${button} @max-wide:px-3!`}
            onClick={() => {
              justRemoved.current = true
              store.change(entry.malId, null, 'Removed from your list')
            }}
          >
            Remove
            <span className="sr-only">{anime.title} from my list</span>
          </button>
        </>
      )}
    </section>
  )
}
