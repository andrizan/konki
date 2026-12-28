import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'konki',
    compatibilityDate: '2026-12-01',
    domains: ['konki.andrizan.com'],
    observability: { enabled: true },
  },
})
