import { bindings, defineConfig, triggers } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'konki',
    entrypoint: './src/worker.ts',
    compatibilityDate: '2026-12-01',
    domains: ['konki.andrizan.com'],
    env: {
      MAL_CLIENT_ID: bindings.secret(),
      MAL_CLIENT_SECRET: bindings.secret(),
      DB: bindings.d1({ name: 'konki', id: '30f9f8f9-20a4-4f8f-9737-f57f67b77421' }),
    },
    // 00:00 to 00:03 in Jakarta. Every run refreshes the broadcasters of one season.
    triggers: [triggers.scheduled({ schedule: '0-3 17 * * *' })],
    observability: { enabled: true },
  },
})
