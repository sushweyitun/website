// Inspects the production build for unexpected routes/files and private content.
// Usage: npm run build && npm run check:dist
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = 'dist';
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(dist).map((f) => relative(dist, f).replace(/\\/g, '/'));
const problems = [];

// 1. Only the published routes and known assets may exist.
const allowed = [
  /^index\.html$/,
  /^research\/index\.html$/,
  /^cv\/index\.html$/,
  /^404\.html$/,
  /^robots\.txt$/,
  /^sitemap-index\.xml$/,
  /^sitemap-0\.xml$/,
  /^favicon\.(svg|ico)$/,
  /^apple-touch-icon\.png$/,
  /^og-image\.png$/,
  /^_astro\/[\w.-]+\.(css|js|woff2?)$/,
  /^_astro\/su-illustration\.[\w-]+\.webp$/,
];
for (const f of files) {
  if (!allowed.some((re) => re.test(f))) problems.push(`unexpected file in build: ${f}`);
}

// 2. Text outputs must not contain private details or unpublished work.
const forbidden = [
  [/\b0\d0-?\d{4}-?\d{4}\b/, 'Japanese mobile phone number'],
  [/[\w.+-]+@[\w-]+\.[\w.]+/, 'email address'],
  [
    /\btradeoff\b|multi-agent engineering workflow|worktree-isolation/i,
    'unpublished project or draft',
  ],
  [/multilingual/i, 'multilingual feature description (excluded by spec)'],
  [/\/(projects|writing|blog|labs)\//, 'link to an unpublished section'],
];
for (const f of files.filter((f) => /\.(html|xml|txt|js|css)$/.test(f))) {
  const text = readFileSync(join(dist, f), 'utf8');
  for (const [re, label] of forbidden) {
    const m = text.match(re);
    // Font files referenced in CSS contain "@" in unrelated contexts; only flag HTML/XML/TXT emails.
    if (m && !(label === 'email address' && /\.(css|js)$/.test(f)))
      problems.push(`${f}: ${label} ("${m[0]}")`);
  }
}

// 3. Sitemap lists exactly the public pages.
const sitemap = readFileSync(join(dist, 'sitemap-0.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
const expected = ['https://su-syt.dev/', 'https://su-syt.dev/cv/', 'https://su-syt.dev/research/'];
if (JSON.stringify(locs) !== JSON.stringify(expected))
  problems.push(`sitemap lists ${JSON.stringify(locs)}, expected ${JSON.stringify(expected)}`);

if (problems.length) {
  console.error(`✗ dist check failed:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ dist: ${files.length} files, only published routes, no private content`);
