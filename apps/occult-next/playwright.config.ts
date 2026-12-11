import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e', testMatch: '**/*.pw.ts', timeout: 45000,
  use: { baseURL: 'http://127.0.0.1:5175' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } }
  ],
  webServer: { command: 'VITE_ENABLE_DESIGN_SYSTEM=true npm run build && npm run preview -- --host 127.0.0.1', url: 'http://127.0.0.1:5175', reuseExistingServer: true, timeout: 120000 }
});
