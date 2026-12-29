import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

type ExternalLinkProps = { href: string; className?: string; children: ReactNode }

/** Every link to another site opens in a new tab, and says so. */
export const ExternalLink = ({ href, className, children }: ExternalLinkProps) => (
  <a href={href} target="_blank" rel="noopener" className={className}>
    {children}
    {/* The no-break space keeps the arrow on the line of the last word. */}
    <span className="whitespace-nowrap">
      {'\u202F'}
      <ArrowUpRight aria-hidden="true" className="inline size-[1em] align-[-0.125em]" />
    </span>
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
)
