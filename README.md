# Konki

Seasonal anime, a weekly airing calendar, and your MyAnimeList in one place. 今期 (_konki_) means "this season".

Seasons come from [MyAnimeList](https://myanimelist.net), air times from [AniList](https://anilist.co).

## Development

Needs Node 24 and pnpm 12.

```sh
pnpm install
pnpm dev
```

Seasons and login need a MyAnimeList API client, free from https://myanimelist.net/apiconfig. Choose app type "web" and
add `http://localhost:4321/auth/callback` as a redirect URL. Put both values in `.dev.vars`, which git ignores:

```
MAL_CLIENT_ID=...
MAL_CLIENT_SECRET=...
```

Without them login does not work, the server answers 503 on season pages, and the browser loads the list from AniList.

| Command           | What it does                                             |
| ----------------- | -------------------------------------------------------- |
| `pnpm dev`        | Dev server on http://localhost:4321                      |
| `pnpm check`      | Format check, lint with type check, and unit tests       |
| `pnpm format`     | Formats every file                                       |
| `pnpm build`      | Production build                                         |
| `pnpm preview`    | Runs the production build locally in the Workers runtime |
| `pnpm run deploy` | Checks, builds, and deploys to Cloudflare Workers        |

## Structure

```
src/
  pages/        Routes. Load data and set caching here, nothing else.
  features/     One folder per feature (season, calendar, my-list, profile): components, logic, and tests together.
  components/   Shared by features: layout, theme, account, my-list controls, and ui.
  layouts/      HTML shell, metadata, and fonts.
  lib/          Code without UI: AniList client, list state, dates, seasons, URL state, SEO.
  lib/server/   Runs on the server only: MyAnimeList client, login session, and page data.
  styles/       Design tokens and fonts.
```

Good to know:

- **Dates** go through `src/lib/date.ts`, the only file that may import dayjs. Math is in UTC. Air times switch to the
  device's UTC offset in the browser, because the cached HTML is shared by everyone.
- **MyAnimeList** is only called by the server, which caches the results. When it does not answer, the page returns 503
  and the browser loads the season from AniList.
- **AniList** is only called by the browser. It refuses requests from Cloudflare Workers, which a local run does not show.
  It allows 30 requests per minute per IP.
- **Login** has no database. The MyAnimeList tokens live in an encrypted cookie, sealed with a key made from
  `MAL_CLIENT_SECRET`. A new secret signs everyone out.
- **Personal data** must never be rendered into a page, because the HTML is cached for everyone. The browser loads it from
  `/api/list`. The `signed-in` cookie only decides which buttons show.
- **List changes** go through `src/lib/list-store.ts`. It shows them at once, saves them in the background, and handles
  Undo and failed saves.
- **Animations** only use Motion, and never run on the first render.
- **File names** are kebab-case. The linter enforces this and the dayjs rule.
- **Types** in `.ts` and `.tsx` are checked by the linter. The Astro type checker does not support TypeScript 7 yet, so
  `.astro` files are not checked. Keep logic out of them.

## License

[MIT](LICENSE)
