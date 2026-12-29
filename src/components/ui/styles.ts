// Class names shared by React components and Astro templates.

export const button =
  'inline-flex h-control items-center justify-center gap-2 rounded-control border border-mute bg-transparent px-4.5 font-bold text-ink hover:bg-card'

export const primaryButton =
  'inline-flex min-h-control items-center justify-center gap-2 rounded-control bg-ink px-6 font-bold text-bg hover:underline'

export const field = 'h-control rounded-control border border-mute bg-card px-2.5 font-medium text-ink'

/** Page gutter. Pair it with `content` on the child. */
export const gutter = 'px-[clamp(1.25rem,4.4cqw,4rem)]'

export const content = 'mx-auto w-full max-w-content'

export const sectionTitle = 'text-[1.375rem] leading-snug font-bold'

export const inlineLink = 'underline underline-offset-3'

export const textLink = 'underline-offset-4 hover:underline'

/**
 * Tab on the season band. Active state: `aria-pressed` on buttons, `aria-current` on links. The shadow closes the
 * hairline gap to the page below.
 */
export const tab =
  'flex min-h-16 items-center gap-3 rounded-control bg-tab-rest px-3.5 py-2 text-left leading-tight text-on-band hover:bg-tab-hover @wide:rounded-b-none aria-[current=true]:bg-tab-active aria-[current=true]:text-tab-active-ink aria-[current=true]:shadow-[0_1px_0_var(--color-tab-active)] aria-pressed:bg-tab-active aria-pressed:text-tab-active-ink aria-pressed:shadow-[0_1px_0_var(--color-tab-active)]'
