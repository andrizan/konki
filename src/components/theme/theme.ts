export const STORAGE_KEY = 'color-scheme'

const FOLLOW_SYSTEM = 'light dark'

const meta = () => document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')

const systemTheme = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

function apply(content: string) {
  const element = meta()
  if (element) element.content = content
}

export const applyStoredTheme = () => apply(localStorage.getItem(STORAGE_KEY) ?? FOLLOW_SYSTEM)

/**
 * Switches to the opposite of what is on screen. Only a choice that differs from the system is stored, so switching
 * back means following the system again.
 */
export function toggleTheme() {
  const current = meta()?.content
  const visible = current === 'light' || current === 'dark' ? current : systemTheme()
  const target = visible === 'dark' ? 'light' : 'dark'
  const override = target === systemTheme() ? null : target
  apply(override ?? FOLLOW_SYSTEM)
  try {
    if (override) localStorage.setItem(STORAGE_KEY, override)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage can be blocked. The theme still applies to this page.
  }
}
