import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['src/**/*.test.ts'],
    // Pin the time zone so device-time tests give the same result on every machine.
    env: { TZ: 'Asia/Jakarta' },
  },
})
