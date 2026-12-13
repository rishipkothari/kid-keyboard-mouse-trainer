import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

// Cloud sessions ship a preinstalled Chromium here; elsewhere Playwright uses its own download.
const cloudChromium = '/opt/pw-browsers/chromium'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    launchOptions: existsSync(cloudChromium) ? { executablePath: cloudChromium } : {},
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Test the production build, the same files Vercel serves.
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
  },
})
