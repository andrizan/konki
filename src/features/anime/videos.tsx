import { Play } from 'lucide-react'
import { useState } from 'react'

import { ExternalLink } from '@/components/ui/external-link'
import { inlineLink, sectionTitle } from '@/components/ui/styles'
import type { Video } from '@/lib/anime-detail'

/** YouTube answers with this size when a still does not exist, instead of with an error. */
const PLACEHOLDER_WIDTH = 120

const thumbnail = (youtubeId: string, size: 'mqdefault' | 'hqdefault' | 'sddefault') =>
  `https://i.ytimg.com/vi/${youtubeId}/${size}.jpg`

/** The large picture behind the play button. Old videos only have a smaller one. */
function Still({ youtubeId }: { youtubeId: string }) {
  const [isSmall, setSmall] = useState(false)
  const check = (image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === PLACEHOLDER_WIDTH) setSmall(true)
  }
  return (
    <img
      // The picture can be there before this code runs, so the load event alone would miss it.
      ref={check}
      src={thumbnail(youtubeId, isSmall ? 'hqdefault' : 'sddefault')}
      alt=""
      width={640}
      height={360}
      loading="lazy"
      decoding="async"
      onLoad={(event) => check(event.currentTarget)}
      className="absolute inset-0 size-full object-cover"
    />
  )
}

/** The pressed button is gone, so the player takes over the focus. */
const takeFocus = (player: HTMLIFrameElement | null) => player?.focus()

const stage = 'relative block aspect-video w-full overflow-hidden rounded-control bg-cover-empty'

/** The YouTube player only loads after a press, so nobody downloads it, or gets tracked by it, just by being here. */
export function Videos({ videos }: { videos: Video[] }) {
  const [index, setIndex] = useState(0)
  const [isPlaying, setPlaying] = useState(false)
  const video = videos[index]
  if (!video) return null
  const { title, youtubeId, date } = video

  return (
    <section aria-labelledby="videos" className="min-w-0">
      <h2 id="videos" className={`${sectionTitle} mb-3`}>
        Teasers and trailers
      </h2>
      {isPlaying ? (
        // The rule asks for a sandbox without scripts or without the player's own origin, and YouTube needs both.
        // oxlint-disable-next-line react/iframe-missing-sandbox
        <iframe
          key={youtubeId}
          ref={takeFocus}
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`}
          title={`YouTube player, ${title}`}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          className={`${stage} scroll-m-4`}
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className={stage}>
          <Still key={youtubeId} youtubeId={youtubeId} />
          <span className="absolute bottom-[clamp(0.875rem,2cqw,1.5rem)] left-[clamp(0.875rem,2cqw,1.5rem)] inline-flex h-control items-center gap-2 rounded-control bg-on-band pr-4.5 pl-3.5 font-bold text-on-band-ink">
            <Play aria-hidden="true" size={20} fill="currentColor" />
            Play {title}
          </span>
        </button>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p className="flex flex-wrap gap-x-3">
          <strong>{title}</strong>
          {date && <span className="text-mute">{date}</span>}
        </p>
        <ExternalLink
          href={`https://www.youtube.com/watch?v=${youtubeId}`}
          className={`${inlineLink} inline-flex min-h-control items-center text-cell`}
        >
          Watch on YouTube
        </ExternalLink>
      </div>
      {videos.length > 1 && (
        // Safari drops list semantics when bullets are removed, hence the explicit role.
        <ul
          role="list" // oxlint-disable-line jsx-a11y/no-redundant-roles
          className="@max-wide:border-t @max-wide:border-line @wide:mt-2 @wide:grid @wide:grid-cols-5 @wide:gap-3"
        >
          {videos.map((item, position) => (
            <li key={item.youtubeId} className="@max-wide:border-b @max-wide:border-line">
              <button
                type="button"
                aria-pressed={position === index}
                onClick={() => {
                  setIndex(position)
                  setPlaying(true)
                }}
                className="group flex w-full text-left @max-wide:items-center @max-wide:gap-3.5 @max-wide:py-2.5 @wide:flex-col @wide:gap-2"
              >
                <img
                  src={thumbnail(item.youtubeId, 'mqdefault')}
                  alt=""
                  width={320}
                  height={180}
                  loading="lazy"
                  decoding="async"
                  className="aspect-video rounded-cover bg-cover-empty object-cover outline-offset-2 outline-ink group-aria-pressed:outline-2 @max-wide:w-28 @max-wide:shrink-0 @wide:w-full"
                />
                <span className="flex min-w-0 flex-col gap-0.5 text-[0.875rem] leading-snug">
                  <span className="font-bold wrap-anywhere underline-offset-3 group-hover:underline">
                    <span className="sr-only">Play </span>
                    {item.title}
                  </span>
                  {item.date && <span className="text-meta text-mute">{item.date}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
