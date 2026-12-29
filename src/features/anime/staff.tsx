import { ExternalLink } from '@/components/ui/external-link'
import { inlineLink, sectionTitle, textLink } from '@/components/ui/styles'
import type { AnimeExtras } from '@/lib/anilist/anime-extras'
import { malPersonUrl, malStaffUrl } from '@/lib/anime'

export const Staff = ({ malId, extras }: { malId: number; extras: AnimeExtras }) => (
  <section aria-labelledby="staff" className="min-w-0">
    <h2 id="staff" className={`${sectionTitle} mb-2.5`}>
      Staff
    </h2>
    <dl className="border-t border-line text-cell">
      {extras.staff.map(({ role, people }) => (
        <div key={role} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-3 border-b border-line py-1.5">
          <dt className="py-0.75 text-mute">{role}</dt>
          <dd className="flex flex-col items-start">
            {people.map(({ id, name }) => (
              <ExternalLink key={id} href={malPersonUrl(name)} className={`${textLink} py-0.75 font-bold`}>
                {name}
              </ExternalLink>
            ))}
          </dd>
        </div>
      ))}
    </dl>
    <ExternalLink
      href={malStaffUrl(malId)}
      className={`${inlineLink} inline-flex min-h-control items-center text-cell`}
    >
      All staff on MyAnimeList
    </ExternalLink>
  </section>
)
