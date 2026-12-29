import { defineConfig } from '@playwright/test'

const port = 4173
const baseURL = `http://127.0.0.1:${port}`
const testTimeoutMs = 30_000
const serverTimeoutMs = 30_000

export default defineConfig({
  testDir: './e2e',
  timeout: testTimeoutMs,
  use: { baseURL, browserName: 'chromium' },
  webServer: {
    command: `pnpm exec serve .output/public --listen tcp://127.0.0.1:${port} --no-clipboard --no-port-switching`,
    url: baseURL,
    timeout: serverTimeoutMs,
    reuseExistingServer: false
  }
})
