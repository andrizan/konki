import { Minus, Plus } from 'lucide-react'

import { ListSelect, StatusSelect } from '@/components/my-list/list-select'
import { Cover } from '@/components/ui/cover'
import { button } from '@/components/ui/styles'
import { TitleLink } from '@/components/ui/title-link'
import type { NextEpisode } from '@/lib/anilist/next-episodes'
import { airTime, today } from '@/lib/date'
import { hasLockedEpisodes, type ListEntry, SCORES, statusName, withStatus, withWatched } from '@/lib/list'

const step =
  'grid h-full w-control place-items-center rounded-control -outline-offset-4! enabled:hover:bg-bg disabled:cursor-default disabled:text-mute disabled:opacity-50'

type EntryRowProps = {
  entry: ListEntry
  next: NextEpisode | undefined
  eager: boolean
  onChange: (after: ListEntry | null, notice: string) => void
}

export function EntryRow({ entry, next, eager, onChange }: EntryRowProps) {
  const { title, nativeTitle, episodes, watched, score, status } = entry
  const isLocked = hasLockedEpisodes(entry)

  function setWatched(count: number) {
    const after = withWatched(entry, count, today('device'))
    const isFinished = after.status === 'completed'
    onChange(after, isFinished ? 'Finished, moved to Completed' : `Saved, episode ${after.watched}`)
  }

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3.5 border-b border-line py-4">
      <div className="flex min-w-0 flex-[1_1_20rem] items-center gap-4">
        <Cover cover={entry.cover} sizes="60px" eager={eager} className="h-21 w-15" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <TitleLink anime={{ malId: entry.malId, anilistId: null, title }} className="text-[1.0625rem]" />
          {nativeTitle && (
            <span lang="ja" className="text-meta text-mute">
              {nativeTitle}
            </span>
          )}
          {next && (
            <span className="text-cell">
              Episode {next.episode} airs {airTime(next.airsAt, 'device')}
            </span>
          )}
        </div>
      </div>
      <fieldset className="flex h-control items-center rounded-control border border-mute bg-card">
        <legend className="sr-only">
          Episodes watched, {title}
          {isLocked && '. Locked, change the status to edit them.'}
        </legend>
        <button
          type="button"
          className={step}
          disabled={isLocked || watched === 0}
          onClick={() => setWatched(watched - 1)}
        >
          <Minus aria-hidden="true" size={18} />
          <span className="sr-only">One episode less</span>
        </button>
        <span className="min-w-24 text-center font-bold tabular-nums">
          {watched} / {episodes ?? '?'}
        </span>
        <button
          type="button"
          className={step}
          disabled={isLocked || (episodes !== null && watched >= episodes)}
          onClick={() => setWatched(watched + 1)}
        >
          <Plus aria-hidden="true" size={18} />
          <span className="sr-only">One episode more</span>
        </button>
      </fieldset>
      <label className="flex items-center gap-2 text-mute">
        Score
        <span className="sr-only">of {title}</span>
        <ListSelect value={score} onChange={(value) => onChange({ ...entry, score: Number(value) }, 'Score saved')}>
          <option value={0}>None</option>
          {SCORES.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </ListSelect>
      </label>
      <StatusSelect
        title={title}
        status={status}
        onChange={(id) => onChange(withStatus(entry, id), `Moved to ${statusName(id)}`)}
        className="w-37.5"
      />
      <button type="button" className={button} onClick={() => onChange(null, 'Removed from your list')}>
        Remove
        <span className="sr-only">{title} from my list</span>
      </button>
    </li>
  )
}
