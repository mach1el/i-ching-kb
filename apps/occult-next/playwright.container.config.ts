import { defineConfig, devices } from '@playwright/test';

/** Browser verification of the real production image, or of production itself. */
const baseURL = process.env.SITE_URL;
if (!baseURL) throw new Error('SITE_URL is required');

export default defineConfig({
  testDir: './tests/container',
  testMatch: '**/*.pw.ts',
  timeout: 90_000,
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  use: { baseURL, ...devices['Desktop Chrome'], trace: 'retain-on-failure' },
  expect: { timeout: 15_000 }
});
