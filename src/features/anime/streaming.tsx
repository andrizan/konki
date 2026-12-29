import { ExternalLink } from '@/components/ui/external-link'
import { sectionTitle, textLink } from '@/components/ui/styles'
import type { AnimeExtras } from '@/lib/anilist/anime-extras'
import type { Broadcaster } from '@/lib/broadcaster'

import { useMore } from './use-more'

const BROADCASTERS_SHOWN = 5

type StreamingProps = {
  /** From AniList. Undefined until it answers. */
  services: AnimeExtras['streaming'] | undefined
  hasFailed: boolean
  /** Official broadcasters in Indonesia. */
  broadcasters: Broadcaster[]
}

function emptyText(services: StreamingProps['services'], hasFailed: boolean) {
  if (services) return 'No streaming service is listed on AniList.'
  return hasFailed ? 'AniList did not answer.' : 'Looking for streaming services'
}

const row = 'flex min-h-12 items-center justify-between gap-4'
const groupTitle = 'text-meta font-bold text-mute'

const ServiceList = ({ services }: { services: Broadcaster[] }) => (
  // Safari drops list semantics when bullets are removed, hence the explicit role.
  // oxlint-disable-next-line jsx-a11y/no-redundant-roles
  <ul role="list">
    {services.map(({ name, url }) => (
      <li key={name} className="border-b border-line">
        {url === null ? (
          <p className={row}>
            <span className="font-bold">{name}</span> <span className="text-meta text-mute">Not confirmed</span>
          </p>
        ) : (
          <ExternalLink href={url} className={`${row} ${textLink} font-bold`}>
            {name}
          </ExternalLink>
        )}
      </li>
    ))}
  </ul>
)

function Indonesian({ broadcasters }: { broadcasters: Broadcaster[] }) {
  const { shown, more } = useMore(broadcasters, BROADCASTERS_SHOWN, 'broadcasters')
  return (
    <>
      <h3 className={`${groupTitle} mt-6`}>Indonesian</h3>
      <ServiceList services={shown} />
      {more}
      <p className="text-meta text-mute">
        <ExternalLink
          href="https://db.silveryasha.id"
          className={`${textLink} inline-flex min-h-control items-center gap-1`}
        >
          Source: DB Tontonan
        </ExternalLink>
      </p>
    </>
  )
}

export const Streaming = ({ services, hasFailed, broadcasters }: StreamingProps) => (
  <section aria-labelledby="streaming" className="flex-[1_1_16.25rem]">
    <h2 id="streaming" className={`${sectionTitle} mb-1.5`}>
      Where to watch
    </h2>
    {broadcasters.length > 0 && <h3 className={groupTitle}>Global</h3>}
    {services && services.length > 0 ? (
      <ServiceList services={services} />
    ) : (
      <p className="py-3 text-mute">{emptyText(services, hasFailed)}</p>
    )}
    {broadcasters.length > 0 && <Indonesian broadcasters={broadcasters} />}
  </section>
)
