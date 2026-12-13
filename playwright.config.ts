import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

// Cloud sessions ship a preinstalled Chromium here; elsewhere Playwright uses its own download.
const cloudChromium = '/opt/pw-browsers/chromium'
// E2E_PORT lets several checkouts run their tests at once.
const port = Number(process.env.E2E_PORT ?? 4173)

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    launchOptions: existsSync(cloudChromium) ? { executablePath: cloudChromium } : {},
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Test the production build, the same files Vercel serves.
  webServer: {
    command: `npm run build && npm run preview -- --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
})
