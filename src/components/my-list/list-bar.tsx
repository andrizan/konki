import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { button, primaryButton } from '@/components/ui/styles'

import { loginAgain } from './login-again'
import { useMyList } from './my-list-provider'

const keepOpen = (event: BeforeUnloadEvent) => event.preventDefault()

/**
 * Reports what happened to a change: saved, not saved, or logged out. It sticks to the bottom of the screen, so Undo is
 * in reach from every row of a long list.
 */
export function ListBar() {
  const { signedIn, state, store, isError, reload, undoRef } = useMyList()
  const barRef = useRef<HTMLDivElement>(null)
  const { notice, canUndo, failed, expired } = state
  const hasFailed = failed.length > 0

  // Unsaved changes only exist on this page, so the browser asks before it closes.
  useEffect(() => {
    if (!hasFailed) return undefined
    window.addEventListener('beforeunload', keepOpen)
    return () => window.removeEventListener('beforeunload', keepOpen)
  }, [hasFailed])

  if (!signedIn) return null

  /** The pressed button goes away, so the focus moves to the bar and its message. */
  const act = (action: () => void) => () => {
    action()
    barRef.current?.focus()
  }

  function readProblem() {
    if (expired) return { title: 'Your MyAnimeList login expired', text: 'Log in again to keep editing your list.' }
    if (hasFailed) {
      return {
        title: 'Not saved to MyAnimeList',
        text: `${failed.join('; ')}. Your change is kept here until it saves.`,
      }
    }
    if (isError) return { title: "Can't load your list right now", text: 'MyAnimeList did not answer.' }
    return null
  }

  function renderActions() {
    if (expired) {
      const { href, label } = loginAgain()
      return (
        <a href={href} className={primaryButton}>
          {label}
        </a>
      )
    }
    if (hasFailed) {
      return (
        <>
          <button type="button" className={primaryButton} onClick={act(() => store.retry())}>
            Save again
          </button>
          <button type="button" className={button} onClick={act(() => store.discard())}>
            Discard change
          </button>
        </>
      )
    }
    if (isError) {
      return (
        <button type="button" className={button} onClick={act(reload)}>
          Try again
        </button>
      )
    }
    return (
      <>
        {canUndo && (
          <button ref={undoRef} type="button" className={button} onClick={act(() => store.undo())}>
            Undo
          </button>
        )}
        <button
          type="button"
          className="grid size-control place-items-center rounded-control hover:bg-bg"
          onClick={() => store.dismiss()}
        >
          <X aria-hidden="true" size={20} />
          <span className="sr-only">Close message</span>
        </button>
      </>
    )
  }

  const problem = readProblem()
  const isOpen = Boolean(problem) || canUndo || notice !== ''
  return (
    <div
      ref={barRef}
      tabIndex={-1}
      data-list-bar={isOpen ? '' : undefined}
      className={
        isOpen
          ? 'sticky bottom-4 z-10 mx-auto flex w-fit max-w-full flex-wrap items-center justify-end gap-x-4 gap-y-2 rounded-control border border-mute bg-card py-2 pr-2 pl-4.5 shadow-lg'
          : 'sr-only'
      }
    >
      {/* Both live regions stay on the page while empty. Screen readers miss regions that appear with their text. */}
      <div className="mr-auto max-w-[42em] wrap-anywhere">
        <output className="block">{problem ? '' : notice}</output>
        <div role="alert">
          {problem && (
            <>
              <strong className="block">{problem.title}</strong>
              <span className="text-mute">{problem.text}</span>
            </>
          )}
        </div>
      </div>
      {isOpen && <div className="flex flex-wrap items-center gap-2">{renderActions()}</div>}
    </div>
  )
}
