import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pages = ['/', '/work/', '/work/ensmart-t3x/', '/work/ensmart-hub/', '/work/coo-mail-forge/', '/journey/', '/skills/', '/ask/'];

const watch = (page: Page) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
};

for (const path of pages) {
  for (const theme of ['dark', 'light']) {
    test(`${path} has no accessibility or script errors in ${theme} mode`, async ({ page }) => {
      const errors = watch(page);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator('h1')).toHaveCount(1);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
  test(`${path} never scrolls sideways`, async ({ page }) => {
    for (const width of [320, 390, 768, 1024, 1100, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}

test('every internal link and anchor resolves', async ({ page, request }) => {
  test.setTimeout(90_000);
  const seen = new Set<string>(), queue = ['/'], anchors: string[] = [];
  while (queue.length) {
    const path = queue.pop()!;
    if (seen.has(path)) continue;
    seen.add(path);
    if (/\.(pdf|png|svg)$/.test(path)) { expect((await request.get(path)).status(), path).toBe(200); continue; }
    expect((await page.goto(path))?.status(), path).toBe(200);
    for (const href of await page.locator('a[href^="/"], a[href^="#"]').evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href)).map((u) => u.pathname + u.hash))) {
      const [p, hash] = href.split('#');
      if (hash) anchors.push(href);
      if (p && !seen.has(p)) queue.push(p);
    }
  }
  expect(seen.size).toBeGreaterThan(13);
  for (const a of new Set(anchors)) {
    const [p, id] = a.split('#');
    expect(await (await request.get(p!)).text(), a).toContain(`id="${id}"`);
  }
});

test('the career chart can be explored by mouse and buttons', async ({ page }) => {
  await page.goto('/');
  const details = page.locator('[data-events]');
  await expect(details.getByRole('heading')).toHaveText(/Moved to Tier 3/);
  await page.getByRole('button', { name: /Nov 2026/ }).click();
  await expect(details.getByRole('heading')).toHaveText(/Ten production bugs/);
  await page.getByRole('button', { name: 'Later' }).click();
  await expect(details.getByRole('heading')).toHaveText(/Human approval/);
  await expect(page.getByRole('button', { name: 'Later' })).toBeDisabled();
});

test('the headline and buttons never sit on lit cells', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The copy sits above the chart on small screens.');
  for (const width of [1100, 1200, 1280, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const hit = await page.evaluate(() => {
      const box = (e: Element) => e.getBoundingClientRect();
      const copy = [...document.querySelectorAll('.copy h1, .copy p, .copy a')].map(box);
      return [...document.querySelectorAll('.lit .cell')].map(box).some((c) => copy.some((k) => k.left < c.right && k.right > c.left && k.top < c.bottom && k.bottom > c.top));
    });
    expect(hit, `at ${width}px`).toBe(false);
  }
});

test('role tabs work with the keyboard and from a link', async ({ page }) => {
  await page.goto('/?for=test');
  await expect(page.getByRole('tab', { name: 'Test automation' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('55 regression tests');
  await page.getByRole('tab', { name: 'Test automation' }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'AI automation' })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('Model Context Protocol');
});

test('work search finds, filters and explains an empty result', async ({ page }) => {
  await page.goto('/work/');
  const search = page.getByRole('searchbox');
  await search.fill('playwright');
  await expect(page.getByRole('status')).toHaveText(/^1 of/);
  await expect(page.getByRole('link', { name: 'EnSmart Hub' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'MediScan' })).toBeHidden();
  await search.fill('cobol');
  await expect(page.getByText('No project matches')).toBeVisible();
  await search.fill('');
  await page.getByRole('button', { name: 'Test automation' }).click();
  await expect(page.getByRole('link', { name: 'YouTube feature tests' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Test automation' })).toHaveAttribute('aria-pressed', 'true');
});

test('skills filter by project', async ({ page }) => {
  await page.goto('/skills/');
  await page.getByRole('button', { name: 'SMEHelp' }).click();
  await expect(page.getByRole('heading', { name: 'Firebase Firestore' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'FastAPI' })).toBeHidden();
});

test('the assistant answers, links to evidence and says when it does not know', async ({ page }) => {
  await page.goto('/ask/');
  await expect(page.getByText('No AI model is running')).toBeVisible();
  await page.getByRole('button', { name: 'What is EnSmart T3X?' }).click();
  await expect(page.getByRole('log')).toContainText('Maaz');
  await page.getByLabel('Your question').fill('<img src=x onerror=alert(1)> capital of France?');
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  await expect(page.getByRole('log')).toContainText('I won’t guess');
  expect(await page.locator('.log img').count()).toBe(0);
  await page.getByRole('log').getByRole('link', { name: 'EnSmart T3X case study' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('EnSmart T3X');
});

test('theme choice is remembered', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Light mode' }).click();
  await page.goto('/work/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('unknown addresses get a helpful 404', async ({ page }) => {
  expect((await page.goto('/nope/'))?.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'See the work' })).toBeVisible();
});

test('security headers are set', async ({ request }) => {
  const h = (await request.get('/')).headers();
  expect(h['content-security-policy']).toContain("script-src 'self';");
  expect(h['x-content-type-options']).toBe('nosniff');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('all content is still there', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Employee of the Month' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Wrote 55 regression tests for ten bugs' })).toBeVisible();
  });
});
