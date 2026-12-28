import { randomUUID } from 'node:crypto'

import cloudflare from '@astrojs/cloudflare'
import { cacheCloudflare } from '@astrojs/cloudflare/cache'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, envField } from 'astro/config'

export default defineConfig({
  site: 'https://konki.andrizan.com',
  output: 'server',
  trailingSlash: 'never',
  adapter: cloudflare({ imageService: 'passthrough' }),
  cache: { provider: cacheCloudflare() },
  session: false,
  env: {
    schema: {
      // Optional, so the site also runs without it: the browser then loads the season from AniList.
      MAL_CLIENT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Needed for login. Also the key that seals the session cookie, so a new secret signs everyone out.
      MAL_CLIENT_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    define: { 'import.meta.env.BUILD_ID': JSON.stringify(randomUUID()) },
    build: {
      // Keep fonts as files: inlining them would download subsets the page never uses.
      assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
    },
  },
})
