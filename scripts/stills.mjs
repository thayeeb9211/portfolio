/**
 * Redraws the still pictures shown before the 3D loads, and to visitors who prefer reduced motion.
 *   node scripts/stills.mjs        needs ffmpeg and Chrome
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { build } from 'vite';
const root = fileURLToPath(new URL('..', import.meta.url)).replaceAll('\\', '/'), media = `${root}public/media`; mkdirSync(media, { recursive: true });
const bundle = async (file, name) => [await build({ root, configFile: false, logLevel: 'error', publicDir: false, build: { write: false, lib: { entry: `${root}src/three/${file}`, name, formats: ['iife'], fileName: name } } })].flat()[0].output[0].code;
const font = 'data:font/woff2;base64,' + readFileSync(`${root}node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2`).toString('base64');
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); page.on('pageerror', (e) => { throw e; });
await page.setContent('<body></body>');
await page.addScriptTag({ content: `${await bundle('line.ts', 'Line')};${await bundle('cases.ts', 'Cases')};window.Line=Line;window.Cases=Cases` });
await page.evaluate(async (f) => { const face = new FontFace('Archivo', `url(${f})`, { weight: '100 900' }); await face.load(); document.fonts.add(face); }, font);
const save = async (name, fn, arg, quality = 82) => {
  const png = `${tmpdir()}/${name}.png`; writeFileSync(png, Buffer.from((await page.evaluate(fn, arg)).slice(22), 'base64'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-quality', String(quality), `${media}/${name}.webp`]); console.log(name);
};
// Draw and read the canvas in the same task, before the browser clears it.
const line = ([w, h]) => { const c = document.createElement('canvas'), s = window.Line.createLine(c); s.resize(w, h); s.update(0.01); s.render(); const u = c.toDataURL(); s.dispose(); return u; };
await save('line', line, [1800, 1360]); await save('line-small', line, [840, 920]);
const story = (p) => { const c = document.createElement('canvas'), s = window.Cases.createCases(c); s.setProgress(p); s.resize(1200, 900, true); for (let i = 0; i < (p === 2 ? 36 : 2); i++) s.update(0.05); s.render(); const u = c.toDataURL(); s.dispose(); return u; };
for (const [name, p] of [['story-support', 0], ['story-tier3', 1], ['story-automation', 2]]) await save(name, story, p);
await browser.close();
