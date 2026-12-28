import { tab } from '@/components/ui/styles'
import { LIST_STATUSES, type ListEntry, type ListStatus } from '@/lib/list'

type StatusTabsProps = {
  /** Null until the list is loaded. */
  entries: ListEntry[] | null
  selected: ListStatus
  onSelect: (status: ListStatus) => void
}

export const StatusTabs = ({ entries, selected, onSelect }: StatusTabsProps) => (
  <fieldset className="grid grid-cols-2 gap-1.5 pb-5 @wide:grid-cols-5 @wide:pb-0">
    <legend className="sr-only">List status</legend>
    {LIST_STATUSES.map(({ id, name }) => (
      <button
        key={id}
        type="button"
        aria-pressed={id === selected}
        onClick={() => onSelect(id)}
        className={`${tab} flex-wrap gap-y-0!`}
      >
        <span className="min-w-[1ch] text-[1.75rem] leading-none font-bold tabular-nums">
          {entries?.filter(({ status }) => status === id).length}
        </span>
        <span className="font-bold">{name}</span>
      </button>
    ))}
  </fieldset>
)
