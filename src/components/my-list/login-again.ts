/** Browser only: the login address that leads back to the current page. */
export const loginAgain = () => ({
  label: 'Log in with MyAnimeList',
  href: `/auth/login?next=${encodeURIComponent(location.pathname + location.search)}`,
})
