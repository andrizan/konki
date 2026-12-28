import { bindings, defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'konki',
    compatibilityDate: '2026-12-01',
    domains: ['konki.andrizan.com'],
    env: { MAL_CLIENT_ID: bindings.secret(), MAL_CLIENT_SECRET: bindings.secret() },
    observability: { enabled: true },
  },
})
