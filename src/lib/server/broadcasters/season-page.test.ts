import { expect, test } from 'vitest'

import { parseSeasonPage } from './season-page'

type Project = { label: string; url: string | null; official: boolean }

const official = (label: string, url: string | null = `https://example.com/${label}`): Project => ({
  label,
  url,
  official: true,
})

const item = (title: string, projects: Project[], image: string | null = '/posters/61987.webp') => ({
  id: 1,
  title,
  image,
  projects,
})

/** The page is an Inertia app: its data is one JSON object in a script tag, with every slash escaped. */
const page = (...groups: { items: unknown[] }[]) => {
  const json = JSON.stringify({ component: 'anime/Season', props: { groups } }).replaceAll('/', String.raw`\/`)
  return `<html><script>{}</script><script data-page="app" type="application/json">${json}</script><div></div></html>`
}

test('lists the official broadcasters of every group', () => {
  const html = page(
    { items: [item('Kusuriya', [official('Netflix Indonesia'), official('Vidio')])] },
    { items: [item('Ao Ashi', [official('iQIYi')], '/posters/61603.webp')] },
  )
  expect(parseSeasonPage(html)).toEqual([
    {
      title: 'Kusuriya',
      malId: 61_987,
      broadcasters: [
        { name: 'Netflix Indonesia', url: 'https://example.com/Netflix Indonesia' },
        { name: 'Vidio', url: 'https://example.com/Vidio' },
      ],
    },
    { title: 'Ao Ashi', malId: 61_603, broadcasters: [{ name: 'iQIYi', url: 'https://example.com/iQIYi' }] },
  ])
})

test('unofficial projects never get in', () => {
  const fansub = { label: 'Some fansub', url: 'https://example.com', official: false }
  const html = page({ items: [item('Both', [fansub, official('Vidio')]), item('Only unofficial', [fansub])] })
  expect(parseSeasonPage(html)).toMatchObject([{ title: 'Both', broadcasters: [{ name: 'Vidio' }] }])
})

test('a poster without a MyAnimeList id leaves the id open', () => {
  const html = page({
    items: [item('Other poster', [official('Vidio')], '/posters/abc.webp'), item('None', [official('Vidio')], null)],
  })
  expect(parseSeasonPage(html).map(({ malId }) => malId)).toEqual([null, null])
})

test('only web addresses become links', () => {
  const urls = [null, '', 'javascript:alert(1)', 'http://example.com']
  const html = page({
    items: [
      item(
        'Kusuriya',
        urls.map((url, index) => official(String(index), url)),
      ),
    ],
  })
  expect(parseSeasonPage(html)[0]?.broadcasters.map(({ url }) => url)).toEqual([null, null, null, 'http://example.com'])
})

test('a page without data is an error, not an empty season', () => {
  expect(() => parseSeasonPage('<html>Just a moment</html>')).toThrow('no season data')
  expect(() => parseSeasonPage('<script>{"component":"Error","props":{}}</script>')).toThrow('no season data')
})
