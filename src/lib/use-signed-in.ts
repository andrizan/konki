import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/** False on the server and during hydration, because the cached HTML is the same for everyone. */
export const useSignedIn = () =>
  useSyncExternalStore(
    subscribe,
    () => document.documentElement.hasAttribute('data-signed-in'),
    () => false,
  )
