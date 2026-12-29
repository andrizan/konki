import { Check } from 'lucide-react'

import { useMyList } from '@/components/my-list/my-list-provider'
import type { Airing } from '@/lib/anilist/airing'
import { isPast, today } from '@/lib/date'
import { hasLockedEpisodes, isFollowed, withWatched } from '@/lib/list'

/** Marks an aired episode as watched. Only shows from the person's own list have this button. */
export function WatchedButton({ airing }: { airing: Airing }) {
  const { state, store } = useMyList()
  const { malId, lastEpisode, title } = airing
  const entry = state.entries.get(malId ?? 0)
  if (!isFollowed(entry)) return null
  if (!isPast(airing.airsAt)) return <p className="text-meta text-mute">On your list</p>

  const isWatched = hasLockedEpisodes(entry) || entry.watched >= lastEpisode

  function markWatched() {
    if (!entry || isWatched) return
    const next = withWatched(entry, lastEpisode, today('device'))
    const isFinished = next.status === 'completed'
    store.change(entry.malId, next, isFinished ? 'Finished, moved to Completed' : `Saved, episode ${lastEpisode}`)
  }

  return (
    // Stays focusable after the press. A disabled button would drop the keyboard focus.
    <button
      type="button"
      aria-disabled={isWatched}
      onClick={markWatched}
      className="inline-flex min-h-control items-center justify-center gap-1.5 rounded-control border border-ink bg-ink px-2 text-cell font-bold text-bg aria-disabled:cursor-default aria-disabled:border-mute aria-disabled:bg-transparent aria-disabled:text-ink"
    >
      {isWatched && <Check aria-hidden="true" size={18} />}
      {isWatched ? 'Watched' : 'Mark watched'}
      <span className="sr-only">
        : {title}, episode {lastEpisode}
      </span>
    </button>
  )
}
