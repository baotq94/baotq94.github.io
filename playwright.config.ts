import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4387';
export default defineConfig({
  testDir: './tests',
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL, reducedMotion: 'reduce' },
  projects: [375, 768, 1440].map((width) => ({
    name: String(width),
    use: { viewport: { width, height: 900 } },
  })),
  webServer: {
    command: 'npm run preview -- --ignore-lock --host 127.0.0.1 --port 4387',
    url: baseURL,
    reuseExistingServer: false,
  },
});
