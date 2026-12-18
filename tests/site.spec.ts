import { expect, test } from '@playwright/test';
import { pages, site, unpublished } from './pages';

for (const p of pages) {
  test.describe(p.path, () => {
    test('renders with correct metadata and no console errors', async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));

      const response = await page.goto(p.path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(p.title);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(p.h1);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${site}${p.path}`,
      );
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        'content',
        `${site}${p.path}`,
      );
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        `${site}/og-image.png`,
      );
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{60,}/);
      expect(errors).toEqual([]);
    });

    test('navigation marks the active page', async ({ page }) => {
      await page.goto(p.path);
      const nav = page.getByRole('navigation', { name: 'Main' });
      await expect(nav.getByRole('link')).toHaveText(['Home', 'Research', 'CV']);
      await expect(nav.locator('[aria-current="page"]')).toHaveText(p.nav);
      await expect(page.getByRole('link', { name: 'Su Shwe Yi Tun', exact: true })).toHaveAttribute(
        'href',
        '/',
      );
    });

    test('has no horizontal overflow', async ({ page }) => {
      await page.goto(p.path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('external links open in a new tab safely', async ({ page }) => {
      await page.goto(p.path);
      const external = page.locator('a[href^="http"]:not([href^="https://su-syt.dev"])');
      expect(await external.count()).toBeGreaterThan(0);
      for (const link of await external.all()) {
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', /noopener/);
        await expect(link).toContainText('(opens in a new tab)');
      }
    });

    test('footer shows the current year and name only', async ({ page }) => {
      await page.goto(p.path);
      await expect(page.getByRole('contentinfo')).toHaveText(
        `© ${new Date().getFullYear()} Su Shwe Yi Tun`,
      );
    });
  });
}

test('home presents approved content only', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'ZAIKO' }).first()).toHaveAttribute(
    'href',
    'https://zaiko.io/en',
  );
  for (const role of [
    'Software Engineer — ZAIKO',
    'Software Engineer — Aluminum Inc.',
    'Junior Web Developer — iCONEXT',
  ]) {
    await expect(page.getByRole('heading', { level: 3, name: role })).toBeVisible();
  }
  await expect(page.locator('article').first()).toContainText('June 2025 – Present');
  await expect(page.getByRole('link', { name: /^Aluminum/ }).first()).toHaveAttribute(
    'href',
    'https://aluminum.io/',
  );
  await expect(page.getByRole('heading', { name: 'Selected publications' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View all research →' })).toHaveAttribute(
    'href',
    '/research/',
  );
  await expect(page.locator('body')).not.toContainText(/multilingual/i);
  const json = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
  );
  expect(json['@type']).toBe('Person');
  expect(json.worksFor.name).toBe('ZAIKO');
  expect(json.url).toBe(`${site}/`);
});

test('research highlights the owner in author lists and links verified records', async ({
  page,
}) => {
  await page.goto('/research/');
  const owner = page.locator('strong', { hasText: 'Su Shwe Yi Tun' });
  await expect(owner).toHaveCount(3); // journal, conference, thesis
  await expect(page.getByRole('link', { name: /Read paper/ })).toHaveCount(2);
  await expect(page.getByRole('link', { name: /Read paper — Multimodal/ })).toHaveAttribute(
    'href',
    'https://doi.org/10.1109/ACCESS.2023.3295832',
  );
  await expect(page.getByRole('link', { name: /View in repository/ })).toHaveAttribute(
    'href',
    'https://hdl.handle.net/10119/17540',
  );
});

test('research groups records by topic and keeps citations separate', async ({ page }) => {
  await page.goto('/research/');
  const topics = page.locator('main article');
  await expect(topics).toHaveCount(2);
  // Shared title and description appear once; both records sit under it.
  const shared = topics.nth(0);
  await expect(
    page.getByRole('heading', {
      name: 'Multimodal Transfer Learning for Oral Presentation Assessment',
    }),
  ).toHaveCount(1);
  await expect(page.getByText('Investigating multimodal transfer learning')).toHaveCount(1);
  await expect(shared.getByRole('heading', { level: 4 })).toHaveText([
    'Journal article · 2023',
    'Master’s thesis · 2021',
  ]);
  await expect(shared.getByRole('link', { name: /Read paper/ })).toHaveAttribute(
    'href',
    'https://doi.org/10.1109/ACCESS.2023.3295832',
  );
  await expect(shared.getByRole('link', { name: /View in repository/ })).toHaveAttribute(
    'href',
    'https://hdl.handle.net/10119/17540',
  );
  // Conference paper is its own entry; no type-based sections remain.
  await expect(topics.nth(1).getByRole('heading', { level: 3 })).toHaveText(
    'Analysis of Modality-Based Presentation Skills Using Sequential Models',
  );
  await expect(
    page.getByRole('heading', { level: 2, name: /thesis|Journal|Conference/i }),
  ).toHaveCount(0);
  // No unconfirmed relationship between the thesis and the article.
  await expect(page.locator('main')).not.toContainText(/extend|based on|builds on/i);
});

test('CV summary is the approved text', async ({ page }) => {
  await page.goto('/cv/');
  await expect(page.locator('section[aria-labelledby="summary"] p')).toHaveText(
    'Software engineer with experience in full-stack web development, backend APIs, payment integrations, and LLM-powered applications. I care about building software that is reliable and easy to maintain.',
  );
});

test('CV groups research records by topic with one citation line per record', async ({ page }) => {
  await page.goto('/cv/');
  const section = page.locator('section[aria-labelledby="publications"]');
  await expect(section.getByRole('heading', { level: 3 })).toHaveText([
    'Multimodal Transfer Learning for Oral Presentation Assessment',
    'Analysis of Modality-Based Presentation Skills Using Sequential Models',
  ]);
  await expect(section.locator('li')).toHaveText(
    [
      'Journal article · IEEE Access, Vol. 11, pp. 84013–84026, 2023.',
      'Master’s thesis · Japan Advanced Institute of Science and Technology (JAIST), 2021.',
      'Conference paper · SCSM 2021 (HCI International 2021), Springer, pp. 358–369, 2021.',
    ],
    { useInnerText: true },
  );
  const links = section.getByRole('link');
  await expect(links).toHaveCount(3);
  await expect(section.getByRole('link', { name: /^Journal article/ })).toHaveAttribute(
    'href',
    'https://doi.org/10.1109/ACCESS.2023.3295832',
  );
  await expect(section.getByRole('link', { name: /^Master’s thesis/ })).toHaveAttribute(
    'href',
    'https://hdl.handle.net/10119/17540',
  );
  await expect(section.getByRole('link', { name: /^Read paper/ })).toHaveAttribute(
    'href',
    'https://doi.org/10.1007/978-3-030-77626-8_24',
  );
  // Research descriptions stay on the Research page.
  await expect(section).not.toContainText('Investigating multimodal transfer learning');

  // On paper the links are hidden, so each record shows its DOI or handle.
  await page.emulateMedia({ media: 'print' });
  await expect(section.getByRole('link')).toHaveCount(0);
  await expect(section.locator('li').nth(0)).toContainText('DOI: 10.1109/ACCESS.2023.3295832');
  await expect(section.locator('li').nth(1)).toContainText('hdl.handle.net/10119/17540');
  await expect(section.locator('li').nth(2)).toContainText('DOI: 10.1007/978-3-030-77626-8_24');
});

test('BibTeX can be copied and downloaded', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/research/');
  await page.getByText('BibTeX', { exact: false }).first().click();
  const copy = page.getByRole('button', { name: 'Copy BibTeX' }).first();
  await expect(copy).toBeVisible();
  await copy.click();
  await expect(page.getByRole('status').first()).toHaveText('Copied to clipboard.');
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toContain('@article{tun2023multimodal');
  expect(clip).toContain('doi       = {10.1109/ACCESS.2023.3295832}');

  const download = page.getByRole('link', { name: 'Download .bib' }).first();
  await expect(download).toHaveAttribute('download', 'tun2023multimodal.bib');
  const href = (await download.getAttribute('href')) ?? '';
  expect(decodeURIComponent(href.split(',')[1] ?? '')).toBe(clip);
});

test('CV has print action and no download without an approved PDF', async ({ page }) => {
  await page.goto('/cv/');
  await expect(page.getByRole('button', { name: 'Print CV' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Download CV/ })).toHaveCount(0);
  for (const heading of [
    'Professional summary',
    'Professional experience',
    'Technical skills',
    'Education',
    'Certifications and qualifications',
    'Research & publications',
    'Languages',
  ]) {
    await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible();
  }
  await expect(page.getByText('Earned 2023')).toBeVisible();
});

test('CV print layout hides chrome and fits A4 without blank pages', async ({
  page,
  browserName,
}, info) => {
  test.skip(browserName !== 'chromium' || info.project.name !== 'desktop-1440');
  await page.goto('/cv/');
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('banner')).toBeHidden();
  await expect(page.getByRole('contentinfo')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Print CV' })).toBeHidden();
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe('rgb(255, 255, 255)');

  const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
  const pageCount = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  expect(pageCount).toBeGreaterThanOrEqual(1);
  expect(pageCount).toBeLessThanOrEqual(3);
});

test('unpublished sections are not reachable', async ({ page }) => {
  for (const path of unpublished) {
    expect((await page.goto(path))?.status(), path).toBe(404);
  }
});

test('custom 404 page is served for unknown routes', async ({ page }) => {
  const response = await page.goto('/does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

test('skip link and keyboard navigation work', async ({ page }, info) => {
  test.skip(info.project.name.startsWith('mobile'), 'keyboard checks run on larger viewports');
  await page.goto('/research/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();

  await page.goto('/');
  // skip link, site name, Home, Research, CV
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  await expect(
    page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'CV' }),
  ).toBeFocused();
  const outline = await page.evaluate(
    () => getComputedStyle(document.activeElement as Element).outlineStyle,
  );
  expect(outline).not.toBe('none');
});

test('robots.txt and sitemap reference the production domain', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain(
    `Sitemap: ${site}/sitemap-index.xml`,
  );
  const xml = await (await request.get('/sitemap-0.xml')).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
  expect(locs).toEqual([`${site}/`, `${site}/cv/`, `${site}/research/`]);
});

test('ZAIKO POS work is described as backend APIs for the mobile application', async ({ page }) => {
  for (const path of ['/', '/cv/']) {
    await page.goto(path);
    const zaiko = page
      .locator('article:not(:has(article))')
      .filter({ has: page.getByRole('heading', { level: 3, name: /ZAIKO/ }) });
    await expect(zaiko).toHaveCount(1);
    await expect(zaiko).toContainText(
      /backend APIs for the mobile point-of-sale \(POS\) application/,
    );
    await expect(page.locator('main')).not.toContainText(
      /(?<!mobile )point-of-sale application|(?<!mobile point-of-sale )\(POS\) application/,
    );
    await expect(page.locator('main')).not.toContainText(
      /native (mobile|app|iOS|Android)|mobile (UI|development|architecture)/i,
    );
    // Owner audit (18 Dec 2026): no infrastructure ownership or asynchronous-processing claims.
    await expect(page.locator('main')).not.toContainText(/infrastructure|asynchronous/i);
  }
});

test('analytics beacon never loads outside the production hostname', async ({ page }) => {
  const beaconRequests: string[] = [];
  page.on(
    'request',
    (r) => r.url().includes('cloudflareinsights.com') && beaconRequests.push(r.url()),
  );
  for (const path of ['/', '/research/', '/cv/']) {
    await page.goto(path);
    await expect(page.locator('script[src*="cloudflareinsights.com"]')).toHaveCount(0);
  }
  expect(beaconRequests).toEqual([]);
});

test('organization names link to verified official sites', async ({ page }) => {
  const orgs: [string, string][] = [
    ['ZAIKO', 'https://zaiko.io/en'],
    ['Aluminum Inc.', 'https://aluminum.io/'],
    ['iCONEXT', 'https://iconext.co.th/'],
    ['Japan Advanced Institute of Science and Technology', 'https://www.jaist.ac.jp/english/'],
    ['University of Information Technology', 'https://www.uit.edu.mm/'],
  ];
  for (const path of ['/', '/cv/']) {
    await page.goto(path);
    for (const [name, href] of orgs) {
      const link = page
        .getByRole('heading', { level: 3 })
        .or(page.locator('article p'))
        .getByRole('link', { name: `${name} (opens in a new tab)`, exact: true })
        .first();
      await expect(link, `${name} on ${path}`).toHaveAttribute('href', href);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
      await expect(link.locator('.ext-icon')).toHaveAttribute('aria-hidden', 'true');
    }
  }
});

test('OAuth and OpenID Connect appear on the CV only', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main')).not.toContainText(/OAuth|OpenID/);
  await page.goto('/cv/');
  await expect(page.locator('main')).toContainText('OAuth 2.0, OpenID Connect');
});

test('homepage illustration: right of intro on desktop, centered above on mobile', async ({
  page,
}, info) => {
  await page.goto('/');
  const img = page.getByRole('img', { name: 'Illustrated portrait of Su holding a cup of coffee' });
  await expect(img).toBeVisible();
  expect(await img.getAttribute('src')).toMatch(/\.webp$/);
  expect(await img.getAttribute('srcset')).toMatch(/\.webp/);

  const box = (await img.boundingBox())!;
  const h1 = (await page.locator('h1').boundingBox())!;
  const ratio = await img.evaluate((el: HTMLImageElement) => el.naturalWidth / el.naturalHeight);
  expect(box.width / box.height).toBeCloseTo(ratio, 2); // aspect ratio preserved

  const width = info.project.use.viewport?.width ?? 0;
  if (width >= 768) {
    expect(box.width).toBeGreaterThanOrEqual(180);
    expect(box.width).toBeLessThanOrEqual(220);
    expect(box.x).toBeGreaterThan(h1.x + h1.width / 2); // right of the intro text
    // Later paragraphs span the full content width, below the illustration.
    const p3 = (await page.getByText(/I’m particularly interested in/).boundingBox())!;
    expect(p3.y).toBeGreaterThanOrEqual(box.y + box.height - 1);
    expect(p3.width).toBeGreaterThan(h1.width + box.width);
  } else {
    expect(box.width).toBeGreaterThanOrEqual(120);
    expect(box.width).toBeLessThanOrEqual(150);
    expect(box.y + box.height).toBeLessThanOrEqual(h1.y); // above the introduction
    const center = box.x + box.width / 2;
    expect(Math.abs(center - width / 2)).toBeLessThan(2); // centered
  }
});

test('illustration is not used on Research or CV', async ({ page }) => {
  for (const path of ['/research/', '/cv/']) {
    await page.goto(path);
    await expect(page.locator('img')).toHaveCount(0);
  }
});
