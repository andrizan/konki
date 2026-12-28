import type { KeyboardEvent, ReactNode, Ref } from 'react'

import { field } from '@/components/ui/styles'
import { LIST_STATUSES, type ListStatus } from '@/lib/list'

/**
 * On Windows, arrow keys change a closed select right away, which would save every status on the way to the wanted one.
 * Opening the options instead matches what macOS does.
 */
function openOnArrow(event: KeyboardEvent<HTMLSelectElement>) {
  const select = event.currentTarget
  if ((event.key !== 'ArrowDown' && event.key !== 'ArrowUp') || event.altKey || !('showPicker' in select)) return
  event.preventDefault()
  select.showPicker()
}

type ListSelectProps = {
  label?: string
  value: string | number
  onChange: (value: string) => void
  className?: string
  ref?: Ref<HTMLSelectElement>
  children: ReactNode
}

/** A select that saves as soon as an option is picked. */
export const ListSelect = ({ label, value, onChange, className = '', ref, children }: ListSelectProps) => (
  <select
    ref={ref}
    aria-label={label}
    value={value}
    onKeyDown={openOnArrow}
    onChange={(event) => onChange(event.target.value)}
    className={`${field} ${className}`}
  >
    {children}
  </select>
)

type StatusSelectProps = {
  title: string
  status: ListStatus
  onChange: (status: ListStatus) => void
  className?: string
  ref?: Ref<HTMLSelectElement>
}

export const StatusSelect = ({ title, status, onChange, className = '', ref }: StatusSelectProps) => (
  <ListSelect
    ref={ref ?? null}
    label={`My list status for ${title}`}
    value={status}
    onChange={(value) => onChange(LIST_STATUSES.find(({ id }) => id === value)?.id ?? status)}
    className={className}
  >
    {LIST_STATUSES.map(({ id, name }) => (
      <option key={id} value={id}>
        {name}
      </option>
    ))}
  </ListSelect>
)
