import { useQuery } from '@tanstack/react-query'
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import { fetchMyList, listApi } from '@/lib/list-api'
import { type ListState, ListStore, SignedOutError } from '@/lib/list-store'
import { useSignedIn } from '@/lib/use-signed-in'

type MyList = {
  signedIn: boolean
  /** Name on MyAnimeList. Null until the list is loaded. */
  userName: string | null
  state: ListState
  store: ListStore
  /** True when the list could not be loaded and is not being loaded again. */
  isError: boolean
  reload: () => void
  /** The Undo button, which takes the focus when a title leaves the page. */
  undoRef: RefObject<HTMLButtonElement | null>
}

const MyListContext = createContext<MyList | null>(null)

export function useMyList(): MyList {
  const list = useContext(MyListContext)
  if (!list) throw new Error('useMyList needs a MyListProvider')
  return list
}

/** Loads the list of the logged-in person once and shares it with everything inside. */
export function MyListProvider({ children }: { children: ReactNode }) {
  const signedIn = useSignedIn()
  const undoRef = useRef<HTMLButtonElement>(null)
  const [store] = useState(() => new ListStore(listApi))
  const state = useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot)

  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ['my-list'],
    queryFn: async () => {
      try {
        const { name, entries } = await fetchMyList()
        store.load(entries)
        return name
      } catch (error) {
        if (error instanceof SignedOutError) store.expire()
        throw error
      }
    },
    retry: (count, error) => count < 1 && !(error instanceof SignedOutError),
    enabled: signedIn,
  })

  const value = useMemo(
    () => ({
      signedIn,
      userName: data ?? null,
      state,
      store,
      isError: isError && !isFetching,
      reload: () => void refetch(),
      undoRef,
    }),
    [signedIn, data, state, store, isError, isFetching, refetch],
  )
  return <MyListContext value={value}>{children}</MyListContext>
}
