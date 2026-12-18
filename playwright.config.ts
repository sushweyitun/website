import { defineConfig, devices } from '@playwright/test';

const port = 4329;
const chrome = devices['Desktop Chrome'];

// Acceptance viewports from the spec: 375, 768, 1024 and 1440 px wide.
const viewports = [
  { name: 'mobile-375', viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
  { name: 'tablet-768', viewport: { width: 768, height: 1024 } },
  { name: 'laptop-1024', viewport: { width: 1024, height: 768 } },
  { name: 'desktop-1440', viewport: { width: 1440, height: 900 } },
];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  // Layout assertions measure the page at rest, so run with reduced motion (no entrance).
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure', reducedMotion: 'reduce' },
  projects: viewports.map(({ name, ...use }) => ({ name, use: { ...chrome, ...use } })),
  // Tests run against the production build (`npm run build` first).
  webServer: {
    command: `npx astro preview --port ${port} --ignore-lock`,
    port,
    reuseExistingServer: !process.env.CI,
  },
});
