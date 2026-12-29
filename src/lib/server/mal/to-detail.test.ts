import { expect, test } from 'vitest'

import { type MalDetail, toDetail } from './to-detail'

const show = (rest: Partial<MalDetail> = {}): MalDetail => ({
  id: 61_987,
  title: 'Kusuriya no Hitorigoto 3rd Season',
  main_picture: { medium: 'm.jpg', large: 'l.jpg' },
  alternative_titles: { en: 'The Apothecary Diaries Season 3', ja: '薬屋のひとりごと 第3期' },
  start_date: '2026-10-02',
  end_date: '2026-12-18',
  start_season: { year: 2026, season: 'fall' },
  synopsis: 'First part.\n\nSecond part.\n\n(Source: Somewhere)',
  mean: 8.39,
  rank: 249,
  num_scoring_users: 70_363,
  num_list_users: 268_474,
  genres: [{ name: 'Drama' }, { name: 'Mystery' }],
  media_type: 'tv',
  status: 'finished_airing',
  num_episodes: 12,
  average_episode_duration: 1438,
  source: 'light_novel',
  rating: 'pg_13',
  studios: [{ id: 28, name: 'OLM' }],
  pictures: [{ medium: '1.jpg', large: '1l.jpg' }],
  videos: [{ title: 'PV 2', url: 'https://youtu.be/YvNvvUeCztE', created_at: 1_790_349_024_000 }],
  related_anime: [],
  ...rest,
})

const related = (id: number, relation: string, rest: Partial<MalDetail> = {}) => ({
  node: show({ id, title: `Title ${id}`, ...rest }),
  relation_type: relation,
  relation_type_formatted: relation,
})

test('MyAnimeList fields become the detail of one title', () => {
  expect(toDetail(show())).toEqual({
    malId: 61_987,
    title: 'Kusuriya no Hitorigoto 3rd Season',
    nativeTitle: '薬屋のひとりごと 第3期',
    englishTitle: 'The Apothecary Diaries Season 3',
    cover: { src: 'm.jpg', srcSet: 'm.jpg 225w, l.jpg 425w', color: null },
    season: { year: 2026, season: 'fall' },
    format: 'TV',
    source: 'Light novel',
    rating: 'PG-13',
    genres: ['Drama', 'Mystery'],
    studios: ['OLM'],
    studioPages: [{ id: 28, name: 'OLM' }],
    episodes: 12,
    minutes: 24,
    status: 'finished',
    aired: '2 Oct to 18 Dec 2026',
    score: 8.39,
    scores: 70_363,
    rank: 249,
    members: 268_474,
    synopsis: ['First part.', 'Second part.'],
    credit: 'Source: Somewhere',
    videos: [{ title: 'PV 2', youtubeId: 'YvNvvUeCztE', date: '25 Sep 2026' }],
    pictures: [{ medium: '1.jpg', large: '1l.jpg' }],
    related: [],
  })
})

test('a title that is still running or not out yet only has a first date', () => {
  expect(toDetail(show({ status: 'currently_airing' }))).toMatchObject({
    status: 'airing',
    aired: 'Since 2 Oct 2026',
  })
  expect(toDetail(show({ status: 'not_yet_aired', start_date: '2027-01' }))).toMatchObject({
    status: 'upcoming',
    aired: 'From Jan 2027',
  })
  expect(toDetail(show({ status: 'not_yet_aired', start_date: '' })).aired).toBeNull()
})

test('missing fields count as unknown', () => {
  const unannounced: MalDetail = {
    id: 1,
    title: 'mofusand',
    alternative_titles: { en: 'mofusand', ja: '' },
    media_type: 'tv',
    status: 'not_yet_aired',
    num_episodes: 0,
    num_list_users: 5,
  }
  expect(toDetail(unannounced)).toMatchObject({
    englishTitle: null,
    season: null,
    rating: null,
    score: null,
    scores: 0,
    rank: null,
    synopsis: [],
    credit: null,
    videos: [],
    pictures: [],
    related: [],
  })
})

test('only videos that YouTube can play are kept', () => {
  const urls = [
    'https://youtu.be/YvNvvUeCztE',
    'https://www.youtube.com/watch?feature=share&v=9aFlpf00KZs',
    'https://www.youtube-nocookie.com/embed/9rProUQlD-I?rel=0',
    'https://example.com/video.mp4',
    'https://youtu.be/short',
  ]
  const videos = urls.map((url) => ({ title: 'PV', url, created_at: 0 }))
  expect(toDetail(show({ videos })).videos.map(({ youtubeId }) => youtubeId)).toEqual([
    'YvNvvUeCztE',
    '9aFlpf00KZs',
    '9rProUQlD-I',
  ])
})

test('related titles start with the main story, without music videos and adult titles', () => {
  const list = [
    related(1, 'other'),
    related(2, 'side_story'),
    related(3, 'sequel'),
    related(4, 'other', { media_type: 'music' }),
    related(5, 'side_story', { rating: 'rx' }),
    related(6, 'prequel', { start_season: { year: 1968, season: 'spring' } }),
    related(7, 'something_new'),
  ]
  const result = toDetail(show({ related_anime: list })).related
  expect(result.map(({ malId }) => malId)).toEqual([6, 3, 2, 1, 7])
  expect(result[0]).toMatchObject({ relation: 'prequel', format: 'TV', episodes: 12, season: 'Spring 1968' })
})
