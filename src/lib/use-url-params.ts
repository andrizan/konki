import { useMemo, useSyncExternalStore } from 'react'

const CHANGE_EVENT = 'konki:url-params'

type Changes = Record<string, string | number | null>

function subscribe(notify: () => void) {
  window.addEventListener('popstate', notify)
  window.addEventListener(CHANGE_EVENT, notify)
  return () => {
    window.removeEventListener('popstate', notify)
    window.removeEventListener(CHANGE_EVENT, notify)
  }
}

/** Query string after applying the changes. Null and empty values remove the parameter. */
export function searchWith(current: URLSearchParams, changes: Changes): string {
  const params = new URLSearchParams(current)
  for (const [name, value] of Object.entries(changes)) {
    if (value === null || value === '') params.delete(name)
    else params.set(name, String(value))
  }
  return params.size > 0 ? `?${params}` : ''
}

export function setUrlParams(changes: Changes, mode: 'push' | 'replace') {
  const url = location.pathname + searchWith(new URLSearchParams(location.search), changes)
  if (mode === 'push') history.pushState(null, '', url)
  else history.replaceState(null, '', url)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

type Click = { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }

/** False when the visitor wants a new tab, a new window, or a download, which the browser handles. */
export const isPlainClick = ({ metaKey, ctrlKey, shiftKey, altKey }: Click) =>
  !(metaKey || ctrlKey || shiftKey || altKey)

/** The URL is the single source of truth, so links, reloads, and the back button all restore the same view. */
export function useUrlParams(serverSearch: string): URLSearchParams {
  const search = useSyncExternalStore(
    subscribe,
    () => location.search,
    () => serverSearch,
  )
  return useMemo(() => new URLSearchParams(search), [search])
}
