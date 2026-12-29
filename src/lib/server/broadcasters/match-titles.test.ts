import { expect, test } from 'vitest'

import { matchTitles } from './match-titles'

const broadcasters = [{ name: 'Vidio', url: null }]
const listing = (title: string, malId: number | null = null) => ({ title, malId, broadcasters })

test('a known id is kept as it is', () => {
  expect(matchTitles([listing('Anything', 5)], [])).toEqual([{ malId: 5, broadcasters }])
})

test('titles match without case, accents, spaces, and punctuation', () => {
  const anime = [{ id: 1, title: 'Demons’ Crest: Pokémon' }]
  expect(matchTitles([listing("Demons'  crest - Pokemon")], anime)).toEqual([{ malId: 1, broadcasters }])
})

test('English titles and synonyms count too', () => {
  const anime = [
    { id: 1, title: 'Kusuriya no Hitorigoto', alternative_titles: { en: 'The Apothecary Diaries' } },
    { id: 2, title: 'Kimetsu no Yaiba', alternative_titles: { synonyms: ['Demon Slayer'], ja: '鬼滅の刃' } },
  ]
  const listings = [listing('The Apothecary Diaries'), listing('Demon Slayer'), listing('鬼滅の刃')]
  expect(matchTitles(listings, anime).map(({ malId }) => malId)).toEqual([1, 2, 2])
})

test('a main title wins from the synonym of another anime', () => {
  const anime = [
    { id: 1, title: 'Aoashi' },
    { id: 2, title: 'Aoashi Special', alternative_titles: { synonyms: ['Aoashi'] } },
  ]
  expect(matchTitles([listing('Aoashi')], anime)).toMatchObject([{ malId: 1 }])
})

test('titles that match nothing are left out', () => {
  expect(matchTitles([listing('Unknown'), listing('!!!')], [{ id: 1, title: '???' }])).toEqual([])
})
