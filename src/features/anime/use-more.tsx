import { type ReactNode, useState } from 'react'

import { button } from '@/components/ui/styles'

/** Shows the start of a long list, with a button for the rest. `noun` is the plural, for example "characters". */
export function useMore<Item>(items: Item[], limit: number, noun: string): { shown: Item[]; more: ReactNode } {
  const [isOpen, setOpen] = useState(false)
  if (items.length <= limit) return { shown: items, more: null }
  return {
    shown: isOpen ? items : items.slice(0, limit),
    more: (
      <button type="button" aria-expanded={isOpen} className={`${button} mt-4`} onClick={() => setOpen(!isOpen)}>
        {isOpen ? `Show fewer ${noun}` : `Show all ${items.length} ${noun}`}
      </button>
    ),
  }
}
