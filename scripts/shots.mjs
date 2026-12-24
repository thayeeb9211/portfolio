// Development helper: screenshots of every page. Usage: node scripts/shots.mjs <base-url> <out-dir>
import { chromium } from '@playwright/test';
const [base = 'http://localhost:8787', out = 'test-results/shots'] = process.argv.slice(2);
const pages = { home: '/', work: '/work/', t3x: '/work/ensmart-t3x/', hub: '/work/ensmart-hub/', journey: '/journey/', skills: '/skills/', ask: '/ask/?q=What%20is%20EnSmart%20T3X%3F' };
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
for (const [size, viewport] of Object.entries({ desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } }))
  for (const theme of ['dark', 'light']) {
    const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    await ctx.addInitScript((t) => localStorage.setItem('theme', t), theme);
    const page = await ctx.newPage();
    for (const [name, path] of Object.entries(pages)) { await page.goto(base + path); await page.waitForTimeout(250); await page.screenshot({ path: `${out}/${name}-${size}-${theme}.png`, fullPage: true }); }
    await ctx.close();
  }
await browser.close();
