// Regenerates public/og.png (the social preview) from the home page. Usage: node scripts/og.mjs <base-url>
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await page.goto(process.argv[2] ?? 'http://localhost:8787');
await page.addStyleTag({ content: '.site-header,.axis,.caption,.details,.actions{display:none!important}.hero{padding:28px 0 0!important}.board{transform-origin:top;}.copy h1{font-size:50px!important}' });
await page.waitForTimeout(300);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
