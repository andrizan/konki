import type { APIRoute } from 'astro'

import { asAccount } from '@/lib/server/account'
import { fetchList } from '@/lib/server/mal/list'

export const GET: APIRoute = ({ cookies }) =>
  asAccount(cookies, async ({ accessToken, name }) => ({ name, entries: await fetchList(accessToken) }))
