import { ExternalLink } from '@/components/ui/external-link'
import { sectionTitle } from '@/components/ui/styles'
import type { AnimeExtras } from '@/lib/anilist/anime-extras'

type StreamingProps = {
  /** Undefined until AniList answers. */
  services: AnimeExtras['streaming'] | undefined
  hasFailed: boolean
}

function emptyText(services: StreamingProps['services'], hasFailed: boolean) {
  if (services) return 'No streaming service is listed on AniList.'
  return hasFailed ? 'AniList did not answer.' : 'Looking for streaming services'
}

export const Streaming = ({ services, hasFailed }: StreamingProps) => (
  <section aria-labelledby="streaming" className="flex-[1_1_16.25rem]">
    <h2 id="streaming" className={`${sectionTitle} mb-1.5`}>
      Where to watch
    </h2>
    {services && services.length > 0 ? (
      // Safari drops list semantics when bullets are removed, hence the explicit role.
      // oxlint-disable-next-line jsx-a11y/no-redundant-roles
      <ul role="list">
        {services.map(({ name, url }) => (
          <li key={name} className="border-b border-line">
            <ExternalLink
              href={url}
              className="flex min-h-12 items-center justify-between gap-4 font-bold underline-offset-4 hover:underline"
            >
              {name}
            </ExternalLink>
          </li>
        ))}
      </ul>
    ) : (
      <p className="py-3 text-mute">{emptyText(services, hasFailed)}</p>
    )}
  </section>
)
