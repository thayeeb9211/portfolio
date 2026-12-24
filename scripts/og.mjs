// Regenerates public/og.png (the link preview) from the home page. Usage: node scripts/og.mjs <base-url>
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await page.goto(process.argv[2] ?? 'http://localhost:8787');
await page.addStyleTag({ content: '.nav,.actions,.cards,.pitch,.skip{display:none!important}.inner{padding-top:2.5rem!important}.hero h1{font-size:80px!important}.who{font-size:20px!important}.stage{top:-128px!important;bottom:auto!important;height:960px!important}.under{max-width:none!important;margin-top:1rem!important}' });
await page.waitForTimeout(400);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
