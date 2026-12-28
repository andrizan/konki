import type { ReactNode } from 'react'

import { button, primaryButton } from './styles'

type MessageProps = {
  title: string
  children: ReactNode
  action?: { label: string; onClick: () => void } | { label: string; href: string }
}

/** Centered note for empty and failed states. */
export const Message = ({ title, children, action }: MessageProps) => (
  <div className="flex flex-col items-center gap-3 px-5 py-18 text-center">
    <h2 className="text-xl font-bold">{title}</h2>
    <p className="text-mute">{children}</p>
    {action &&
      ('href' in action ? (
        <a href={action.href} className={primaryButton}>
          {action.label}
        </a>
      ) : (
        <button type="button" className={button} onClick={action.onClick}>
          {action.label}
        </button>
      ))}
  </div>
)

type LoadErrorProps = { what: string; source?: 'AniList' | 'MyAnimeList'; retry: () => void }

export const LoadError = ({ what, source = 'AniList', retry }: LoadErrorProps) => (
  <div role="alert">
    <Message title={`Can't load ${what} right now`} action={{ label: 'Try again', onClick: retry }}>
      {source} did not answer. It usually comes back within a few minutes.
    </Message>
  </div>
)
