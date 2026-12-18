// Full-page screenshots at the acceptance viewports plus a CV print preview.
// Requires a running preview server: `npm run build && npx astro preview`,
// then `node scripts/screenshots.mjs [outDir]` (BASE defaults to http://localhost:4321).
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.env.BASE ?? 'http://localhost:4321';
const out = process.argv[2] ?? 'screenshots';
mkdirSync(out, { recursive: true });
const paths = { home: '/', research: '/research/', cv: '/cv/', 404: '/missing/' };
const widths = [375, 768, 1024, 1440];

const browser = await chromium.launch();
for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  for (const [name, path] of Object.entries(paths)) {
    await page.goto(base + path);
    await page.screenshot({ path: `${out}/${width}-${name}.png`, fullPage: true });
  }
  await page.close();
}

// Print preview: the CV as Chromium prints it on A4.
const page = await browser.newPage();
await page.goto(base + '/cv/');
writeFileSync(`${out}/cv-print.pdf`, await page.pdf({ format: 'A4', preferCSSPageSize: true }));
await page.emulateMedia({ media: 'print' });
await page.setViewportSize({ width: 794, height: 1123 }); // A4 at 96 dpi
await page.screenshot({ path: `${out}/cv-print-preview.png`, fullPage: true });
await browser.close();
console.log(`Saved screenshots to ${out}/`);
