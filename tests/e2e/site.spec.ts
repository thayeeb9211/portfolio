import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pages = ['/', '/work/', '/work/ensmart-t3x/', '/work/ensmart-hub/', '/work/coo-mail-forge/', '/journey/', '/skills/', '/ask/'];
const watch = (page: Page) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
};
const calm = (page: Page) => page.emulateMedia({ reducedMotion: 'reduce' });

for (const path of pages) {
  test(`${path} has no accessibility or script errors`, async ({ page }) => {
    const errors = watch(page);
    await calm(page); await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
  test(`${path} never scrolls sideways`, async ({ page }) => {
    await calm(page);
    for (const width of [320, 390, 768, 1000, 1100, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 }); await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}

test('every internal link and anchor resolves', async ({ page, request }) => {
  test.setTimeout(120_000); await calm(page);
  const seen = new Set<string>(), queue = ['/'], anchors: string[] = [];
  while (queue.length) {
    const path = queue.pop()!;
    if (seen.has(path)) continue;
    seen.add(path);
    if (/\.(pdf|png|svg|mp4)$/.test(path)) { expect((await request.get(path)).status(), path).toBe(200); continue; }
    expect((await page.goto(path))?.status(), path).toBe(200);
    for (const href of await page.locator('a[href^="/"], a[href^="#"]').evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href)).map((u) => u.pathname + u.hash))) {
      const [p, hash] = href.split('#');
      if (hash) anchors.push(href);
      if (p && !seen.has(p)) queue.push(p);
    }
    for (const src of await page.locator('img, source, video').evaluateAll((els) => els.flatMap((e) => [e.getAttribute('src'), e.getAttribute('srcset'), e.getAttribute('poster')]).filter(Boolean) as string[])) if (!seen.has(src)) { seen.add(src); expect((await request.get(src)).status(), src).toBe(200); }
  }
  expect(seen.size).toBeGreaterThan(20);
  for (const a of new Set(anchors)) { const [p, id] = a.split('#'); expect(await (await request.get(p!)).text(), a).toContain(`id="${id}"`); }
});

test.describe('the 3D line on the home page', () => {
  test('holds each case until someone approves it', async ({ page }) => {
    const errors = watch(page);
    await page.goto('/');
    const approve = page.getByRole('button', { name: 'Approve' });
    await expect(approve).toBeEnabled({ timeout: 40_000 });
    await approve.click();
    await expect(page.getByRole('status')).toHaveText(/Approved/);
    await expect(approve).toBeDisabled();
    await expect(approve).toBeEnabled({ timeout: 40_000 });
    expect(errors).toEqual([]);
  });
  test('never covers the words or buttons, whatever the window size', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The scene sits below the words on small screens.'); test.setTimeout(120_000);
    await page.setViewportSize({ width: 1000, height: 700 }); await page.goto('/');
    await expect(page.getByRole('button', { name: 'Approve' })).toBeEnabled({ timeout: 40_000 });
    for (const [width, height] of [[1000, 700], [1024, 1366], [1100, 800], [1280, 720], [1440, 1080], [1920, 1080], [2560, 1440]] as const) {
      await page.setViewportSize({ width, height }); await page.waitForTimeout(900);
      const clash = await page.evaluate(() => {
        const box = (s: string) => document.querySelector(s)!.getBoundingClientRect(), ask = box('[data-ask]'), copy = box('.under');
        return { overlap: ask.left < copy.right && ask.right > copy.left && ask.top < copy.bottom && ask.bottom > copy.top, offscreen: ask.left < 0 || ask.right > innerWidth };
      });
      expect(clash, `at ${width}x${height}`).toEqual({ overlap: false, offscreen: false });
    }
  });
  test('can be paused', async ({ page }) => {
    await page.goto('/');
    const pause = page.getByRole('button', { name: 'Pause motion' });
    await pause.click({ timeout: 40_000 });
    await expect(pause).toHaveAttribute('aria-pressed', 'true');
  });
  test('leaves a still picture when 3D is unavailable', async ({ page }) => {
    const errors = watch(page);
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await page.goto('/'); await page.waitForTimeout(2500);
    await expect(page.locator('[data-hero] img')).toBeVisible();
    await expect(page.locator('[data-hero]')).not.toHaveClass(/live/);
    await expect(page.getByRole('button', { name: 'Approve' })).toBeHidden();
    expect(errors.filter((e) => !/WebGL/.test(e))).toEqual([]);
  });
  test('stays still for visitors who prefer reduced motion', async ({ page }) => {
    await calm(page); await page.goto('/'); await page.waitForTimeout(2000);
    await expect(page.locator('.live')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'The hard ones, taken apart' })).toBeVisible();
  });
});

test('the career story follows the stage buttons', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-track]').scrollIntoViewIfNeeded();
  await expect(page.locator('.story.live')).toBeVisible({ timeout: 40_000 });
  await page.evaluate(() => document.querySelectorAll<HTMLElement>('[data-go]')[2]!.click());
  await expect(page.locator('[data-stage="2"]')).toHaveClass(/on/, { timeout: 40_000 });
  await expect(page.locator('[data-go="2"]')).toHaveAttribute('aria-current', 'step');
});

test.describe('the T3X film', () => {
  for (const [name, partial] of [['a host that only sends whole files', false], ['a host that can send parts of a file', true]] as const)
    test(`plays from ${name}`, async ({ page }) => {
      await calm(page);
      let loaded = false; page.on('request', (r) => { if (r.url().includes('.mp4')) loaded = true; });
      await page.route('**/*.mp4', async (route) => {
        const res = await route.fetch({ headers: { ...route.request().headers(), range: '' } }), body = await res.body(), range = /bytes=(\d+)-(\d*)/.exec(route.request().headers().range ?? '');
        if (!partial || !range) return route.fulfill({ status: 200, contentType: 'video/mp4', body });
        const from = Number(range[1]), to = range[2] ? Number(range[2]) : body.length - 1;
        return route.fulfill({ status: 206, contentType: 'video/mp4', body: body.subarray(from, to + 1), headers: { 'content-range': `bytes ${from}-${to}/${body.length}`, 'accept-ranges': 'bytes' } });
      });
      await page.goto('/work/ensmart-t3x/');
      const video = page.locator('video');
      expect(loaded, 'nothing is downloaded before Play').toBe(false);
      await page.getByRole('button', { name: 'Play the film' }).click();
      await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 40_000 }).toBeGreaterThan(0.3);
      expect(await video.evaluate((v: HTMLVideoElement) => v.controls)).toBe(true);
      expect((await video.evaluate((v: HTMLVideoElement) => v.currentSrc)).startsWith('blob:')).toBe(!partial);
      await video.evaluate((v: HTMLVideoElement) => v.pause());
      expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    });
  test('says so when it cannot load', async ({ page }) => {
    await calm(page); await page.route('**/*.mp4', (r) => r.abort()); await page.goto('/work/ensmart-t3x/');
    await page.getByRole('button', { name: 'Play the film' }).click();
    await expect(page.getByRole('button', { name: /did not load/ })).toBeEnabled();
  });
});

test('T3X requests show how far the assistant can go', async ({ page }) => {
  await calm(page); await page.goto('/work/ensmart-t3x/');
  await page.getByRole('tab', { name: 'Recover twelve gateways' }).click();
  await expect(page.locator('#panel-r2')).toContainText('Explicit confirmation needed');
  await page.getByRole('tab', { name: 'Recover twelve gateways' }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Do the riskiest operation' })).toBeFocused();
  await expect(page.locator('#panel-r3')).toContainText('Refused');
});

test('a capability card opens the matching role', async ({ page }) => {
  await calm(page); await page.goto('/');
  await page.getByRole('list').getByRole('link', { name: 'Test automation' }).click();
  await expect(page.getByRole('tab', { name: 'Test automation' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#panel-test')).toContainText('55 regression tests');
  await page.goto('/?for=software');
  await expect(page.getByRole('tab', { name: 'Software engineering' })).toHaveAttribute('aria-selected', 'true');
});

test('a bug can be picked to see its cause and fix', async ({ page }) => {
  await calm(page); await page.goto('/');
  await page.getByRole('tab', { name: 'A page that loaded forever' }).click();
  await expect(page.locator('#panel-bug2')).toContainText('30-second limit');
  await expect(page.locator('#panel-bug0')).toBeHidden();
});

test('the career chart can be explored by mouse and buttons', async ({ page }) => {
  await calm(page); await page.goto('/journey/');
  const details = page.locator('[data-events]');
  await expect(details.getByRole('heading')).toHaveText(/Moved to Tier 3/);
  await page.getByRole('button', { name: /Nov 2026/ }).click();
  await expect(details.getByRole('heading')).toHaveText(/Ten production bugs/);
  await page.getByRole('button', { name: 'Later' }).click();
  await expect(details.getByRole('heading')).toHaveText(/Human approval/);
  await expect(page.getByRole('button', { name: 'Later' })).toBeDisabled();
});

test('the small-screen menu opens, closes and works', async ({ page }) => {
  await calm(page); await page.setViewportSize({ width: 390, height: 800 }); await page.goto('/');
  await page.getByText('Menu', { exact: true }).click();
  await expect(page.getByRole('link', { name: 'Journey' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name: 'Journey' })).toBeHidden();
  await page.getByText('Menu', { exact: true }).click();
  await page.getByRole('link', { name: 'Skills' }).click();
  await expect(page).toHaveURL(/skills/);
});

test('work search finds, filters and explains an empty result', async ({ page }) => {
  await calm(page); await page.goto('/work/');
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
  await calm(page); await page.goto('/skills/');
  await page.getByRole('button', { name: 'SMEHelp' }).click();
  await expect(page.getByRole('heading', { name: 'Firebase Firestore' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'FastAPI' })).toBeHidden();
});

test('the assistant answers, links to evidence and says when it does not know', async ({ page }) => {
  await calm(page); await page.goto('/ask/');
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
    for (const name of ['One fix that reaches all of them', 'Sign-in failed for some passwords', 'Wrote 55 regression tests for ten bugs']) await expect(page.getByRole('heading', { name })).toBeVisible();
    await page.goto('/work/ensmart-t3x/');
    await expect(page.locator('video')).toHaveAttribute('controls', '');
    await expect(page.getByRole('heading', { name: 'Voice control' })).toBeVisible();
  });
});
