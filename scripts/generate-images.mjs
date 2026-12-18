// Renders the raster icons and the Open Graph image from HTML with Playwright.
// Run after changing the name, headline, or palette:  node scripts/generate-images.mjs
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('..', import.meta.url);
const font = (pkg, file) =>
  readFileSync(
    fileURLToPath(new URL(`node_modules/@fontsource-variable/${pkg}/files/${file}`, root)),
  ).toString('base64');
const inter = font('inter', 'inter-latin-wght-normal.woff2');

const fonts = `
  @font-face { font-family: I; font-weight: 100 900; src: url(data:font/woff2;base64,${inter}) format('woff2'); }
  * { margin: 0; box-sizing: border-box; }
`;

const icon = (size) => `<style>${fonts}
  body { width:${size}px; height:${size}px; background:#80505a; display:grid; place-items:center; }
  span { font: 600 ${size * 0.56}px/1 I; color:#fcfbf8; }
</style><span>S</span>`;

const og = `<style>${fonts}
  body { width:1200px; height:630px; background:#fcfbf8; color:#242424; padding:96px 104px; display:flex; flex-direction:column; justify-content:space-between; font-family:I; }
  .name { font-size:76px; font-weight:600; letter-spacing:-0.025em; }
  .role { margin-top:20px; font-size:36px; color:#555555; }
  .rule { width:72px; height:4px; background:#80505a; margin-top:44px; }
  .foot { display:flex; justify-content:space-between; border-top:1px solid #e1ded8; padding-top:28px; font-size:26px; color:#555555; }
  .foot b { color:#80505a; font-weight:500; }
</style>
<div><div class="name">Su Shwe Yi Tun</div><div class="role">Software Engineer · Tokyo, Japan</div><div class="rule"></div></div>
<div class="foot"><span>Software engineering · Applied AI</span><b>su-syt.dev</b></div>`;

const browser = await chromium.launch();
async function shot(html, width, height, out) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const buf = await page.screenshot({ type: 'png' });
  writeFileSync(fileURLToPath(new URL(`public/${out}`, root)), buf);
  await page.close();
  return buf;
}

await shot(og, 1200, 630, 'og-image.png');
await shot(icon(180), 180, 180, 'apple-touch-icon.png');
const png32 = await shot(icon(32), 32, 32, 'icon-32.png');

// Wrap the 32px PNG in a minimal ICO container (PNG-in-ICO is supported by all modern browsers).
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6);
header.writeUInt8(32, 7);
header.writeUInt8(0, 8);
header.writeUInt8(0, 9);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(png32.length, 14);
header.writeUInt32LE(22, 18);
writeFileSync(fileURLToPath(new URL('public/favicon.ico', root)), Buffer.concat([header, png32]));

await browser.close();
console.log('Generated public/og-image.png, apple-touch-icon.png, icon-32.png, favicon.ico');
