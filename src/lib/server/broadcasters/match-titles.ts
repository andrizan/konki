import type { MalTitle } from '@/lib/server/mal/to-anime'

import type { Listing } from './season-page'
import type { TitleBroadcasters } from './store'

/** Two spellings of one title get the same key: case, accents, spaces, and punctuation do not count. */
const titleKey = (title: string) =>
  title
    .normalize('NFKD')
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]/gu, '')

/** Finds the MyAnimeList id of the titles that came without one. Titles that match nothing are left out. */
export function matchTitles(
  listings: Listing[],
  anime: Pick<MalTitle, 'id' | 'title' | 'alternative_titles'>[],
): TitleBroadcasters[] {
  const otherNames = anime.flatMap(({ id, alternative_titles: { en = '', ja = '', synonyms = [] } = {} }) =>
    [en, ja, ...synonyms].map((name) => [titleKey(name), id] as const),
  )
  // The last one wins, so main titles go last.
  const ids = new Map([...otherNames, ...anime.map(({ id, title }) => [titleKey(title), id] as const)])
  ids.delete('')

  return listings.flatMap(({ title, malId, broadcasters }) => {
    const id = malId ?? ids.get(titleKey(title))
    return id === undefined ? [] : [{ malId: id, broadcasters }]
  })
}
