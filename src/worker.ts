import { handle } from '@astrojs/cloudflare/handler'
import type { D1Database, ScheduledController } from '@cloudflare/workers-types'

import { refreshBroadcasters } from '@/lib/server/broadcasters/refresh'
import { seasonToRefresh } from '@/lib/server/broadcasters/season-to-refresh'

/** Entry point of the Worker: pages come from Astro, and the schedule in cloudflare.config.ts starts `scheduled`. */
export default {
  fetch: handle,
  scheduled: ({ scheduledTime }: ScheduledController, { DB }: { DB: D1Database }) =>
    refreshBroadcasters(DB, seasonToRefresh(scheduledTime)),
}
