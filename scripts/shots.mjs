// Development helper: screenshots of every page. Usage: node scripts/shots.mjs <base-url> <out-dir> [names...]
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
const [base = 'http://localhost:8787', out = 'test-results/shots', ...only] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const pages = { home: '/', work: '/work/', t3x: '/work/ensmart-t3x/', hub: '/work/ensmart-hub/', coo: '/work/coo-mail-forge/', journey: '/journey/', skills: '/skills/', ask: '/ask/?q=What%20is%20EnSmart%20T3X%3F' };
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [size, viewport] of Object.entries({ desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } })) {
  const still = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  for (const [name, path] of Object.entries(pages)) if (!only.length || only.includes(name)) { await still.goto(base + path); await still.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } scrollTo(0, 0); }); await still.waitForTimeout(200); await still.screenshot({ path: `${out}/${name}-${size}.png`, fullPage: true }); }
  if (only.length && !only.includes('live')) continue;
  const live = await browser.newPage({ viewport }); live.on('console', (m) => /stall|GL Driver/.test(m.text()) || console.log(size, m.text())); live.on('pageerror', (e) => console.log('ERR', e.message));
  await live.goto(base); await live.waitForSelector('.hero.live', { timeout: 60000 }); await live.waitForTimeout(3500); await live.screenshot({ path: `${out}/live-${size}-0.png` });
  await live.click('[data-approve]'); await live.waitForTimeout(3000); await live.screenshot({ path: `${out}/live-${size}-1.png` });
  await live.evaluate(() => document.querySelector('.track').scrollIntoView()); await live.waitForSelector('.story.live', { timeout: 60000 });
  for (const [i, f] of [0.03, 0.3, 0.5, 0.97].entries()) { await live.evaluate((k) => { const t = document.querySelector('.track'); scrollTo(0, scrollY + t.getBoundingClientRect().top + (t.offsetHeight - innerHeight) * k); }, f); await live.waitForTimeout(6000); await live.screenshot({ path: `${out}/live-${size}-${i + 2}.png` }); }
}
await browser.close();
