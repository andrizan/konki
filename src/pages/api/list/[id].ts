import type { APIRoute } from 'astro'
import { z } from 'astro/zod'

import { LIST_STATUSES } from '@/lib/list'
import { asAccount } from '@/lib/server/account'
import { removeEntry, updateEntry } from '@/lib/server/mal/list'

const id = z.coerce.number().int().positive()

// MyAnimeList allows partial dates. An empty text clears the date.
const date = z.string().regex(/^(\d{4}(-\d{2}){0,2})?$/)
const count = z.number().int().min(0).max(100_000)

// Every field is optional, because only changes are sent.
const update = z.strictObject({
  status: z.exactOptional(z.enum(LIST_STATUSES.map((status) => status.id))),
  score: z.exactOptional(z.number().int().min(0).max(10)),
  num_watched_episodes: z.exactOptional(count),
  is_rewatching: z.exactOptional(z.boolean()),
  start_date: z.exactOptional(date),
  finish_date: z.exactOptional(date),
  priority: z.exactOptional(z.number().int().min(0).max(2)),
  num_times_rewatched: z.exactOptional(count),
  rewatch_value: z.exactOptional(z.number().int().min(0).max(5)),
  tags: z.exactOptional(z.string().max(5000)),
  comments: z.exactOptional(z.string().max(50_000)),
})

const badRequest = () => Response.json({ error: 'invalid' }, { status: 400 })

export const PATCH: APIRoute = async ({ cookies, params, request }) => {
  const anime = id.safeParse(params.id)
  const body = update.safeParse(await request.json().catch(() => null))
  if (!anime.success || !body.success) return badRequest()
  return asAccount(cookies, async ({ accessToken }) => {
    await updateEntry(accessToken, anime.data, body.data)
    return {}
  })
}

export const DELETE: APIRoute = ({ cookies, params }) => {
  const anime = id.safeParse(params.id)
  if (!anime.success) return badRequest()
  return asAccount(cookies, ({ accessToken }) => removeEntry(accessToken, anime.data))
}
