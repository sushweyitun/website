// Validates the production build in dist/:
//  - every internal href/src/srcset (and same-origin absolute URL) resolves to a built file
//  - every same-page #fragment points at an existing id
//  - required generated assets exist
//  - canonical URLs and sitemap entries use SITE_URL and resolve to built pages
// Usage: npm run build && npm run check:links
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = 'dist';
const site = new URL('https://su-syt.dev');
const errors = [];

const required = [
  'index.html',
  '404.html',
  'robots.txt',
  'sitemap-index.xml',
  'favicon.svg',
  'favicon.ico',
  'apple-touch-icon.png',
  'og-image.png',
];
for (const file of required) {
  if (!existsSync(join(dist, file))) errors.push(`missing generated asset: ${file}`);
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

/** Map a URL path to a file in dist, or null. */
function resolve(pathname) {
  const clean = decodeURIComponent(pathname);
  const candidates = clean.endsWith('/')
    ? [join(dist, clean, 'index.html')]
    : [join(dist, clean), join(dist, clean, 'index.html'), join(dist, `${clean}.html`)];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile()) ?? null;
}

const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
let checked = 0;

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const page = relative(dist, file);
  const pagePath = '/' + page.replace(/index\.html$/, '').replace(/\\/g, '/');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

  const refs = [
    ...[...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/\ssrcset="([^"]*)"/g)].flatMap((m) =>
      m[1].split(',').map((s) => s.trim().split(/\s+/)[0]),
    ),
    ...[...html.matchAll(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/g)].map((m) => m[1]),
  ];

  for (const ref of refs) {
    if (!ref || /^(mailto:|tel:|javascript:|data:)/.test(ref)) continue;
    if (ref.startsWith('#')) {
      checked++;
      if (ref.length > 1 && !ids.has(decodeURIComponent(ref.slice(1))))
        errors.push(`${page}: broken fragment ${ref}`);
      continue;
    }
    const url = new URL(ref, new URL(pagePath, site));
    if (url.origin !== site.origin) continue; // external link
    checked++;
    if (!resolve(url.pathname)) errors.push(`${page}: broken internal link ${ref}`);
    if (url.hash && url.pathname === pagePath && !ids.has(url.hash.slice(1)))
      errors.push(`${page}: broken fragment ${ref}`);
  }

  if (page !== '404.html') {
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (!canonical) errors.push(`${page}: missing canonical URL`);
    else if (!canonical.startsWith(site.origin))
      errors.push(`${page}: canonical ${canonical} does not use ${site.origin}`);
    if (!/<meta property="og:title"/.test(html)) errors.push(`${page}: missing Open Graph title`);
  }
}

for (const sitemap of files.filter((f) => /sitemap-\d+\.xml$/.test(f))) {
  for (const [, loc] of readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(loc);
    if (url.origin !== site.origin) errors.push(`sitemap: ${loc} does not use ${site.origin}`);
    else if (!resolve(url.pathname)) errors.push(`sitemap: ${loc} has no built page`);
  }
}

const robots = existsSync(join(dist, 'robots.txt'))
  ? readFileSync(join(dist, 'robots.txt'), 'utf8')
  : '';
if (!robots.includes(`${site.origin}/sitemap-index.xml`))
  errors.push(`robots.txt does not reference ${site.origin}/sitemap-index.xml`);

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(
  `✓ ${htmlFiles.length} pages, ${checked} internal links/assets, all resolve (${site.origin})`,
);
