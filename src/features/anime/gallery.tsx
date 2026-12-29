import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { type KeyboardEvent, useRef, useState } from 'react'

import { button, sectionTitle } from '@/components/ui/styles'
import type { Picture } from '@/lib/anime-detail'

import { useMore } from './use-more'

const SHOWN = 6

const turnButton = `${button} bg-card! px-2.5!`

type GalleryProps = { title: string; pictures: Picture[] }

export function Gallery({ title, pictures }: GalleryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const { shown, more } = useMore(pictures, SHOWN, 'pictures')
  const picture = index === null ? undefined : pictures[index]

  function open(position: number) {
    setIndex(position)
    dialogRef.current?.showModal()
  }

  /** Goes around at both ends. */
  const turn = (step: 1 | -1) => setIndex((current) => ((current ?? 0) + step + pictures.length) % pictures.length)

  function onKeyDown({ key }: KeyboardEvent) {
    if (key === 'ArrowLeft') turn(-1)
    if (key === 'ArrowRight') turn(1)
  }

  return (
    <section aria-labelledby="gallery" className="min-w-0">
      <h2 id="gallery" className={`${sectionTitle} mb-3`}>
        Gallery
      </h2>
      {/* Safari drops list semantics when bullets are removed, hence the explicit role. */}
      <ul
        role="list" // oxlint-disable-line jsx-a11y/no-redundant-roles
        className={`grid grid-cols-3 gap-2 @wide:grid-cols-6 @wide:gap-3 ${pictures.length > 4 ? '@desk:grid-cols-3' : '@desk:grid-cols-2'}`}
      >
        {shown.map(({ medium }, position) => (
          <li key={medium}>
            <button
              type="button"
              aria-label={`Open picture ${position + 1} of ${pictures.length}`}
              onClick={() => open(position)}
              className="block w-full rounded-cover outline-offset-2 outline-ink hover:outline-2"
            >
              <img
                src={medium}
                alt=""
                width={225}
                height={315}
                loading="lazy"
                decoding="async"
                className="aspect-5/7 w-full rounded-cover bg-cover-empty object-cover"
              />
            </button>
          </li>
        ))}
      </ul>
      {more}
      {/* The arrow keys are a shortcut for the two buttons inside. */}
      <dialog
        ref={dialogRef}
        aria-label={`Gallery, ${title}`}
        onKeyDown={onKeyDown}
        onClose={() => setIndex(null)}
        className="size-full max-h-none max-w-none grid-cols-2 grid-rows-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-y-5 bg-[#0d0f14] p-5 text-ink always-dark open:grid @wide:grid-cols-[7rem_minmax(0,1fr)_7rem] @wide:grid-rows-[2.75rem_minmax(0,1fr)]"
      >
        <output className="font-bold">
          {(index ?? 0) + 1} of {pictures.length}
        </output>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className={`${button} justify-self-end bg-card! @wide:col-span-2`}
        >
          <X aria-hidden="true" size={18} />
          Close
        </button>
        <button
          type="button"
          onClick={() => turn(-1)}
          className={`${turnButton} justify-self-start @max-wide:row-start-3`}
        >
          <ChevronLeft aria-hidden="true" size={24} />
          <span className="sr-only">Previous picture</span>
        </button>
        <div className="grid size-full min-h-0 place-items-center @max-wide:col-span-2 @max-wide:row-start-2">
          {picture && (
            <img
              key={picture.large}
              src={picture.large}
              // The small picture is there already and fills the space while the large one loads.
              style={{ background: `url(${picture.medium}) center / contain no-repeat` }}
              alt={`${title}, ${(index ?? 0) + 1} of ${pictures.length}`}
              className="h-full max-h-200 min-h-0 w-full rounded-control object-contain"
            />
          )}
        </div>
        <button
          type="button"
          onClick={() => turn(1)}
          className={`${turnButton} justify-self-end @max-wide:row-start-3`}
        >
          <ChevronRight aria-hidden="true" size={24} />
          <span className="sr-only">Next picture</span>
        </button>
      </dialog>
    </section>
  )
}
