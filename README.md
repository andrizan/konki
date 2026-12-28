# Konki

Seasonal anime and a weekly airing calendar. 今期 (_konki_) means "this season".

Data comes from [AniList](https://anilist.co), with links to [MyAnimeList](https://myanimelist.net).

## Development

Needs Node 24 and pnpm 12.

```sh
pnpm install
pnpm dev
```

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
  features/     One folder per feature (season, calendar): components, logic, and tests together.
  components/   Shared by features: layout, theme, and ui.
  layouts/      HTML shell, metadata, and fonts.
  lib/          Code without UI: AniList client, dates, seasons, URL state, SEO.
  lib/server/   Runs on the server only.
  styles/       Design tokens and fonts.
```

Good to know:

- **Dates** go through `src/lib/date.ts`, the only file that may import dayjs. Math is in UTC. Air times switch to the
  device's UTC offset in the browser, because the cached HTML is shared by everyone.
- **AniList** allows 30 requests per minute per IP. The server caches its results, and when it cannot reach AniList the
  page answers 503 and the browser fetches the data itself.
- **Animations** only use Motion, and never run on the first render.
- **File names** are kebab-case. The linter enforces this and the dayjs rule.
- **Types** in `.ts` and `.tsx` are checked by the linter. The Astro type checker does not support TypeScript 7 yet, so
  `.astro` files are not checked. Keep logic out of them.

## License

[MIT](LICENSE)
