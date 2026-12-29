import { X } from 'lucide-react'

import { button } from '@/components/ui/styles'

import type { TagField } from './tag-links'

const FIELDS = [
  { field: 'genre', label: 'Genre' },
  { field: 'studio', label: 'Studio' },
] as const

type ActiveTagsProps = {
  tags: Record<TagField, string | null>
  onRemove: (field: TagField) => void
}

/** The genre and studio the list is filtered on. The other filters show their choice in the toolbar. */
export const ActiveTags = ({ tags, onRemove }: ActiveTagsProps) =>
  (tags.genre ?? tags.studio) !== null && (
    <div className="flex flex-wrap gap-2.5">
      {FIELDS.map(({ field, label }) => {
        const value = tags[field]
        if (value === null) return null
        return (
          <button
            key={field}
            type="button"
            aria-label={`Remove filter, ${label.toLowerCase()} ${value}`}
            className={`${button} px-3.5!`}
            onClick={() => onRemove(field)}
          >
            <span className="font-medium text-mute">{label}</span>
            {value}
            <X aria-hidden="true" size={18} />
          </button>
        )
      })}
    </div>
  )
