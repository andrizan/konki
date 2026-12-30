import { expect, test, vi } from 'vitest'

import { type ListEntry, withStatus, withWatched } from './list'
import { type ListApi, ListStore, SignedOutError } from './list-store'

const TODAY = '2026-12-28'

const entry = (rest: Partial<ListEntry> = {}): ListEntry => ({
  malId: 1,
  title: 'Kanata Kara',
  nativeTitle: null,
  cover: { color: null },
  genres: [],
  studios: [],
  format: 'TV',
  episodes: 24,
  minutes: 24,
  status: 'watching',
  score: 0,
  watched: 3,
  finishedOn: null,
  ...rest,
})

const setup = (api: Partial<ListApi> = {}) => {
  const save = vi.fn<ListApi['save']>(api.save ?? (async () => {}))
  const remove = vi.fn<ListApi['remove']>(api.remove ?? (async () => ({})))
  const store = new ListStore({ save, remove })
  store.load([entry()])
  return { store, save, remove, shown: () => store.snapshot().entries.get(1) }
}

const watch = (store: ListStore, watched: number) => {
  const current = store.snapshot().entries.get(1)
  if (current) store.change(1, withWatched(current, watched, TODAY), `Saved, episode ${watched}`)
}

/** Lets every pending request of the fake API finish. */
const settle = () => vi.waitFor(() => new Promise((resolve) => setTimeout(resolve, 0)))

test('a change shows at once and is announced when it is saved', async () => {
  const { store, save, shown } = setup()
  watch(store, 4)
  expect(shown()?.watched).toBe(4)
  expect(store.snapshot()).toMatchObject({ notice: '', canUndo: true })

  await settle()
  expect(save).toHaveBeenCalledExactlyOnceWith(1, { num_watched_episodes: 4 })
  expect(store.snapshot()).toMatchObject({ notice: 'Saved, episode 4', canUndo: true, failed: [] })
})

test('quick clicks on one title become at most two requests, in order', async () => {
  const { store, save } = setup()
  watch(store, 4)
  watch(store, 5)
  watch(store, 6)
  await settle()
  expect(save.mock.calls).toEqual([
    [1, { num_watched_episodes: 4 }],
    [1, { num_watched_episodes: 6 }],
  ])
})

test('undo returns to the entry before the last change', async () => {
  const { store, save, shown } = setup()
  watch(store, 4)
  await settle()
  store.undo()
  await settle()
  expect(shown()?.watched).toBe(3)
  expect(save).toHaveBeenLastCalledWith(1, { num_watched_episodes: 3 })
  expect(store.snapshot()).toMatchObject({ notice: 'Change undone', canUndo: false })
})

test('undoing an added title removes it', async () => {
  const { store, remove } = setup()
  store.change(2, entry({ malId: 2, status: 'plan_to_watch', watched: 0 }), 'Added to Plan to watch')
  await settle()
  store.undo()
  await settle()
  expect(remove).toHaveBeenCalledExactlyOnceWith(2)
  expect([...store.snapshot().entries.keys()]).toEqual([1])
})

test('undoing a removal restores what Konki does not show', async () => {
  const { store, save, shown } = setup({ remove: async () => ({ status: 'watching', comments: 'Rewatch' }) })
  store.change(1, null, 'Removed from your list')
  expect(shown()).toBeUndefined()
  await settle()
  store.undo()
  await settle()
  expect(shown()).toEqual(entry())
  expect(save).toHaveBeenCalledExactlyOnceWith(1, {
    status: 'watching',
    comments: 'Rewatch',
    num_watched_episodes: 3,
  })
})

test('undoing a removal puts the title back in its place', async () => {
  const { store } = setup()
  store.load([entry(), entry({ malId: 2 }), entry({ malId: 3 })])
  store.change(2, null, 'Removed from your list')
  await settle()
  store.undo()
  expect([...store.snapshot().entries.keys()]).toEqual([1, 2, 3])
  await settle()
  expect([...store.snapshot().entries.keys()]).toEqual([1, 2, 3])
})

test('a failed change stays visible until it is saved again', async () => {
  let online = false
  const { store, shown } = setup({
    save: async () => {
      if (!online) throw new Error('offline')
    },
  })
  watch(store, 4)
  await settle()
  expect(shown()?.watched).toBe(4)
  expect(store.snapshot()).toMatchObject({ failed: ['Kanata Kara, episode 4'], notice: '' })

  online = true
  store.retry()
  await settle()
  expect(store.snapshot()).toMatchObject({ failed: [], notice: 'Saved, episode 4' })
})

test('discarding a failed change shows the saved entry', async () => {
  const { store, shown } = setup({ save: () => Promise.reject(new Error('offline')) })
  watch(store, 4)
  await settle()
  store.discard()
  expect(shown()?.watched).toBe(3)
  expect(store.snapshot()).toMatchObject({ failed: [], canUndo: false, notice: 'Change discarded' })
})

test.each([
  ['a status', withStatus(entry(), 'on_hold'), 'Kanata Kara, On hold'],
  ['a score', entry({ score: 8 }), 'Kanata Kara, score 8'],
  ['a cleared score', entry({ score: 0, watched: 3 }), 'Kanata Kara, no score'],
  ['a removal', null, 'Kanata Kara, removal'],
])('%s that failed is described', async (_, after, text) => {
  const { store } = setup({
    save: () => Promise.reject(new Error('offline')),
    remove: () => Promise.reject(new Error('offline')),
  })
  if (text.endsWith('no score')) store.load([entry({ score: 5 })])
  store.change(1, after, '')
  await settle()
  expect(store.snapshot().failed).toEqual([text])
})

test('an expired login is reported instead of a failed change', async () => {
  const { store } = setup({ save: () => Promise.reject(new SignedOutError()) })
  watch(store, 4)
  await settle()
  expect(store.snapshot()).toMatchObject({ expired: true, failed: [] })
})
