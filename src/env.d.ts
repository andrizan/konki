interface ImportMetaEnv {
  /** Set in astro.config.ts. */
  readonly BUILD_ID: string
}

// Only what the site uses. The complete types that Cloudflare generates replace browser types that components need.
declare module 'cloudflare:workers' {
  /** Set in cloudflare.config.ts. */
  export const env: { DB: import('@cloudflare/workers-types').D1Database }
}
