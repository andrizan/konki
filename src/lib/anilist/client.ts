const ENDPOINT = 'https://graphql.anilist.co'
const TIMEOUT_MS = 10_000

export const PAGE_SIZE = 50

type GraphQLResponse<Data> = { data: Data | null; errors?: { message: string }[] }

/** Runs on the server and in the browser. AniList allows CORS and limits each IP to 30 requests per minute. */
export async function anilist<Data>(query: string, variables: Record<string, unknown>, signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables }),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  if (!response.ok) throw new Error(`AniList responded with ${response.status}`)

  const { data, errors }: GraphQLResponse<Data> = await response.json()
  if (!data) throw new Error(errors?.[0]?.message ?? 'AniList returned no data')
  return data
}

/** Requests several pages at once through aliases (p1, p2, ...), so a whole season or week costs one request. */
export const pages = (count: number, selection: string) =>
  Array.from(
    { length: count },
    (_, i) => `p${i + 1}: Page(page: ${i + 1}, perPage: ${PAGE_SIZE}) { ${selection} }`,
  ).join('\n')
