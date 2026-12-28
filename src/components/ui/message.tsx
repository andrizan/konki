import type { ReactNode } from 'react'

import { button } from './styles'

type MessageProps = {
  title: string
  children: ReactNode
  action?: { label: string; onClick: () => void }
}

/** Centered note for empty and failed states. */
export const Message = ({ title, children, action }: MessageProps) => (
  <div className="flex flex-col items-center gap-3 px-5 py-18 text-center">
    <h2 className="text-xl font-bold">{title}</h2>
    <p className="text-mute">{children}</p>
    {action && (
      <button type="button" className={button} onClick={action.onClick}>
        {action.label}
      </button>
    )}
  </div>
)

type LoadErrorProps = { what: string; retry: () => void }

export const LoadError = ({ what, retry }: LoadErrorProps) => (
  <div role="alert">
    <Message title={`Can't load ${what} right now`} action={{ label: 'Try again', onClick: retry }}>
      AniList did not answer. It usually comes back within a few minutes.
    </Message>
  </div>
)
