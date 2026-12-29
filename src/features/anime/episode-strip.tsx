import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { useMyList } from '@/components/my-list/my-list-provider'
import { field, sectionTitle } from '@/components/ui/styles'
import { type AnimeExtras, fetchAirTimes } from '@/lib/anilist/anime-extras'
import type { AnimeDetail } from '@/lib/anime-detail'
import { dayKey, formatDay, offsetLabel, today } from '@/lib/date'
import { hasLockedEpisodes } from '@/lib/list'

import {
  countEpisodes,
  describeEpisodes,
  episodePage,
  markEpisode,
  NO_SCHEDULE,
  pageCount,
  pageOfEpisode,
} from './episodes'

const cell =
  'flex h-15 w-full flex-col items-center justify-center gap-0.5 rounded-control border leading-tight whitespace-nowrap tabular-nums @wide:h-17'

// 13 and 14 episodes fit on one row instead of leaving one or two behind.
const COLUMNS: Record<number, string> = {
  13: 'grid-cols-7 @desk:grid-cols-13',
  14: 'grid-cols-7 @desk:grid-cols-14',
}

const KINDS = {
  aired: 'border-line',
  next: 'border-2 border-ink',
  later: 'border-line text-mute',
}

type EpisodeStripProps = {
  anime: AnimeDetail
  /** Undefined until AniList answers, null when it does not have the title. */
  extras: AnimeExtras | null | undefined
  hasFailed: boolean
}

/** One cell per episode. For titles on the person's list, a press marks everything up to that episode as watched. */
export function EpisodeStrip({ anime, extras, hasFailed }: EpisodeStripProps) {
  const { state, store } = useMyList()
  const [pickedPage, setPage] = useState<number | null>(null)
  const entry = state.entries.get(anime.malId)
  const isLocked = entry !== undefined && hasLockedEpisodes(entry)

  // Without AniList nothing is held back, so progress can still be saved.
  const schedule = extras ?? (extras === null || hasFailed ? NO_SCHEDULE : null)
  const count = countEpisodes(anime, schedule)
  const { known, aired } = count
  const next = schedule?.next ?? null

  const latest = anime.status === 'airing' ? (aired ?? 1) : 1
  const lastPage = pageCount(known) - 1
  const page = Math.min(pickedPage ?? pageOfEpisode(entry ? entry.watched + 1 : latest, known), lastPage)
  const episodes = episodePage(known, page)

  const { data: pageTimes } = useQuery({
    queryKey: ['air-times', extras?.anilistId, page],
    queryFn: ({ signal }) => fetchAirTimes(extras?.anilistId ?? 0, episodes, signal),
    enabled: Boolean(extras?.hasMoreAirTimes) && known > 0,
  })
  const airTimes = pageTimes ?? schedule?.airTimes ?? {}

  // Nothing to list and nothing to announce.
  if (known === 0 && !next) return null

  const hasTimes = next !== null || episodes.some((episode) => airTimes[episode] !== undefined)
  const note = [
    entry && `${entry.watched} of ${aired || known || '?'} watched`,
    hasTimes && `times in ${offsetLabel('device')}`,
  ]
    .filter(Boolean)
    .join(', ')
  const columns = COLUMNS[known] ?? 'grid-cols-6 @desk:grid-cols-12'

  function describeControls(): string | null {
    if (!entry) return null
    if (isLocked) return 'Completed titles are locked. Change the status to edit the episodes.'
    if (!aired) return null
    return entry.watched < aired
      ? 'Press an episode to mark it and all earlier ones as watched.'
      : 'Press an episode to change how far you have watched.'
  }
  const hint = describeControls()

  function mark(episode: number) {
    if (!entry || isLocked) return
    const { after, notice } = markEpisode(entry, episode, today('device'))
    // Keeps the pressed button on the page when it was the last episode of a long show's page.
    setPage(page)
    store.change(entry.malId, after, notice)
  }

  function kindOf(episode: number): keyof typeof KINDS {
    if (aired !== null && episode <= aired) return 'aired'
    return episode === next?.episode ? 'next' : 'later'
  }

  return (
    <section aria-labelledby="episodes" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5">
        <h2 id="episodes" className={`${sectionTitle} text-balance`}>
          {hasFailed && anime.status !== 'finished' ? 'Episodes' : describeEpisodes(anime, count, next)}
        </h2>
        {note && <p className="text-mute">{note[0]?.toUpperCase() + note.slice(1)}</p>}
      </div>
      {lastPage > 0 && (
        <label className="flex items-center gap-2.5 text-mute">
          Episodes
          <select value={page} onChange={({ target }) => setPage(Number(target.value))} className={field}>
            {Array.from({ length: lastPage + 1 }, (_, index) => {
              const range = episodePage(known, index)
              return (
                <option key={range[0]} value={index}>
                  {range[0]} to {range.at(-1)}
                </option>
              )
            })}
          </select>
        </label>
      )}
      {episodes.length > 0 && (
        // Safari drops list semantics when bullets are removed, hence the explicit role.
        <ol
          role="list" // oxlint-disable-line jsx-a11y/no-redundant-roles
          className={`grid ${columns} gap-1 @max-[22.4375rem]:grid-cols-6 @wide:gap-1.5`}
        >
          {episodes.map((episode) => {
            const kind = kindOf(episode)
            const airsAt = airTimes[episode]
            const content = (
              <>
                <span className={`font-bold ${known > 999 ? 'text-base' : 'text-lg @wide:text-xl'}`}>
                  <span className="sr-only">Episode </span>
                  {episode}
                </span>
                {airsAt !== undefined && (
                  <span className="text-meta">
                    <span className="sr-only">, </span>
                    {formatDay(dayKey(airsAt, 'device'), 'D MMM')}
                  </span>
                )}
              </>
            )
            return (
              <li key={episode}>
                {entry && kind === 'aired' ? (
                  // Stays focusable when the last episode locks the title. A disabled button would drop the focus.
                  <button
                    type="button"
                    aria-pressed={episode <= entry.watched}
                    aria-disabled={isLocked}
                    onClick={() => mark(episode)}
                    className={`${cell} border-mute bg-card not-aria-disabled:hover:border-ink not-aria-disabled:not-aria-pressed:hover:bg-bg aria-disabled:cursor-default aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-bg forced-colors:aria-pressed:bg-[Highlight]`}
                  >
                    {content}
                  </button>
                ) : (
                  <span className={`${cell} ${KINDS[kind]}`}>
                    {content}
                    {kind === 'next' && <span className="sr-only">, next</span>}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      )}
      {hint && <p className="text-[0.875rem] text-mute">{hint}</p>}
    </section>
  )
}
