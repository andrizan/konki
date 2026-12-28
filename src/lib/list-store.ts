import { type ListEntry, type ListUpdate, statusName, toUpdate } from './list'

export type ListApi = {
  save: (id: number, update: ListUpdate) => Promise<void>
  /** Resolves to the fields that put the title back. */
  remove: (id: number) => Promise<ListUpdate>
}

/** The login ran out or was withdrawn on MyAnimeList. */
export class SignedOutError extends Error {}

export type ListState = {
  /** The list as the person sees it: what is saved, with every unsaved change on top. */
  entries: ReadonlyMap<number, ListEntry>
  /** Outcome of the last change, for the status message. */
  notice: string
  canUndo: boolean
  /** Changes that did not reach MyAnimeList, described for the person. */
  failed: string[]
  expired: boolean
}

/** Null stands for a title that is not on the list. */
type Draft = ListEntry | null

function describe(before: Draft, after: Draft): string {
  const title = (after ?? before)?.title ?? ''
  if (!after) return `${title}, removal`
  if (before?.status !== after.status) return `${title}, ${statusName(after.status)}`
  if (before.watched !== after.watched) return `${title}, episode ${after.watched}`
  return `${title}, ${after.score ? `score ${after.score}` : 'no score'}`
}

/**
 * Holds the list while a page is open. A change shows at once and is saved in the background, one request at a time per
 * title. Changes made during a request are combined into the next one.
 */
export class ListStore {
  readonly #api: ListApi
  readonly #listeners = new Set<() => void>()

  /** Every title seen on this page. A removed one keeps its place, so Undo puts it back there. */
  readonly #order = new Set<number>()
  readonly #saved = new Map<number, ListEntry>()
  readonly #drafts = new Map<number, Draft>()
  readonly #removed = new Map<number, ListUpdate>()
  readonly #saving = new Set<number>()
  readonly #failed = new Set<number>()

  #last: { id: number; before: Draft; notice: string } | null = null
  #canUndo = false
  #notice = ''
  #expired = false
  #state: ListState

  constructor(api: ListApi) {
    this.#api = api
    this.#state = this.#read()
  }

  readonly subscribe = (listener: () => void) => {
    this.#listeners.add(listener)
    return () => this.#listeners.delete(listener)
  }

  readonly snapshot = () => this.#state

  load(entries: ListEntry[]) {
    this.#saved.clear()
    this.#order.clear()
    for (const entry of entries) {
      this.#saved.set(entry.malId, entry)
      this.#order.add(entry.malId)
    }
    for (const id of this.#drafts.keys()) this.#order.add(id)
    this.#emit()
  }

  expire() {
    this.#expired = true
    this.#emit()
  }

  /** The notice appears once the change is saved. */
  change(id: number, after: Draft, notice: string) {
    const before = this.#state.entries.get(id) ?? null
    // Adding a title again starts fresh. Only Undo brings back what was removed with it.
    if (!before) this.#removed.delete(id)
    this.#start(id, after, { before, notice, canUndo: true })
  }

  undo() {
    if (!this.#last || !this.#canUndo) return
    const { id, before } = this.#last
    this.#start(id, before, { before: null, notice: 'Change undone', canUndo: false })
  }

  retry() {
    for (const id of this.#failed) void this.#save(id)
  }

  discard() {
    for (const id of this.#failed) this.#drafts.delete(id)
    this.#failed.clear()
    this.#canUndo = false
    this.#notice = 'Change discarded'
    this.#emit()
  }

  dismiss() {
    this.#canUndo = false
    this.#notice = ''
    this.#emit()
  }

  #start(id: number, draft: Draft, { before, notice, canUndo }: { before: Draft; notice: string; canUndo: boolean }) {
    this.#order.add(id)
    this.#drafts.set(id, draft)
    this.#last = { id, before, notice }
    this.#canUndo = canUndo
    this.#notice = ''
    void this.#save(id)
  }

  async #save(id: number) {
    this.#failed.delete(id)
    this.#emit()
    if (this.#saving.has(id)) return
    this.#saving.add(id)
    try {
      for (let draft = this.#drafts.get(id); draft !== undefined; draft = this.#drafts.get(id)) {
        // One at a time, so MyAnimeList ends up with the latest change.
        await this.#send(id, draft)
        if (this.#drafts.get(id) === draft) this.#drafts.delete(id)
      }
      if (this.#last?.id === id) this.#notice = this.#last.notice
    } catch (error) {
      if (error instanceof SignedOutError) this.#expired = true
      else this.#failed.add(id)
    }
    this.#saving.delete(id)
    this.#emit()
  }

  async #send(id: number, draft: Draft) {
    const saved = this.#saved.get(id) ?? null
    if (!draft) {
      if (!saved) return
      this.#removed.set(id, await this.#api.remove(id))
      this.#saved.delete(id)
      return
    }
    const update = { ...(!saved && this.#removed.get(id)), ...toUpdate(saved, draft) }
    if (Object.keys(update).length > 0) await this.#api.save(id, update)
    this.#removed.delete(id)
    this.#saved.set(id, draft)
  }

  #read(): ListState {
    const entries = new Map<number, ListEntry>()
    for (const id of this.#order) {
      const entry = this.#drafts.has(id) ? this.#drafts.get(id) : this.#saved.get(id)
      if (entry) entries.set(id, entry)
    }
    return {
      entries,
      notice: this.#notice,
      canUndo: this.#canUndo,
      failed: [...this.#failed].map((id) => describe(this.#saved.get(id) ?? null, this.#drafts.get(id) ?? null)),
      expired: this.#expired,
    }
  }

  #emit() {
    this.#state = this.#read()
    for (const listener of this.#listeners) listener()
  }
}
