/** Only paths on this site, so a crafted link cannot send people elsewhere after they sign in. */
export function safeNext(next: string | null, origin: string): string {
  const url = next?.startsWith('/') ? URL.parse(next, origin) : null
  return url?.origin === origin ? url.pathname + url.search : '/my-list'
}

/** Must match an address registered at MyAnimeList: the live site, or localhost during development. */
export const callbackUrl = (url: URL, site: URL | undefined) =>
  new URL('/auth/callback', url.hostname === 'localhost' ? url : (site ?? url)).href
