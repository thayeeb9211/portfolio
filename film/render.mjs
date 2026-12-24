/**
 * Renders the T3X film and its poster into public/media. Needs ffmpeg and Chrome.
 *   node film/render.mjs            about 15 minutes on a laptop
 *   node film/render.mjs --stills 5 20 32     a few frames only, into film/out
 */
import { spawn, execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url)).replaceAll('\\', '/'), out = `${root}film/out`, media = `${root}public/media`, FPS = 30, WORKERS = 2;
mkdirSync(out, { recursive: true }); mkdirSync(media, { recursive: true });
const bundle = await build({ root, configFile: false, logLevel: 'error', publicDir: false, build: { write: false, minify: false, lib: { entry: `${root}film/film.ts`, name: 'T3X', formats: ['iife'], fileName: 'film' } } });
const code = [bundle].flat()[0].output[0].code;
const font = 'data:font/woff2;base64,' + readFileSync(`${root}node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2`).toString('base64');

async function open() {
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage(); page.on('pageerror', (e) => { throw e; });
  await page.setContent('<canvas></canvas>'); await page.addScriptTag({ content: `${code};window.T3X=T3X` });
  await page.evaluate(async (f) => {
    const face = new FontFace('Archivo', `url(${f})`, { weight: '100 900', stretch: '62% 125%' }); await face.load(); document.fonts.add(face);
    const c = document.querySelector('canvas'), film = window.T3X.createFilm(c); window.frame = (t) => { film.draw(t); return c.toDataURL('image/jpeg', 0.95).slice(23); };
  }, font);
  return { browser, at: async (t) => Buffer.from(await page.evaluate((x) => window.frame(x), t), 'base64'), duration: await page.evaluate(() => window.T3X.DURATION) };
}

if (process.argv[2] === '--stills') {
  const f = await open(); for (const t of process.argv.slice(3)) writeFileSync(`${out}/still-${t}.jpg`, await f.at(Number(t))); await f.browser.close(); process.exit();
}
const parts = await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
  const f = await open(), frames = Math.round(f.duration * FPS), a = Math.round((frames * w) / WORKERS), b = Math.round((frames * (w + 1)) / WORKERS), tmp = `${out}/part${w}.tmp.mp4`, file = `${out}/part${w}.mp4`;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '13', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a; i < b; i++) { if (!ff.stdin.write(await f.at(i / FPS))) await new Promise((r) => ff.stdin.once('drain', r)); if (i % 50 === 0) console.log(`worker ${w}: ${i - a}/${b - a}`); }
  ff.stdin.end(); const status = await new Promise((r) => ff.on('close', r)); if (status) throw new Error(`ffmpeg failed (${status})`);
  renameSync(tmp, file); if (w === 0) writeFileSync(`${out}/poster.jpg`, await f.at(19.6)); await f.browser.close(); return file;
}));
writeFileSync(`${out}/list.txt`, parts.map((p) => `file '${p}'`).join('\n'));
const ff = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
ff('-f', 'concat', '-safe', '0', '-i', `${out}/list.txt`, '-c', 'copy', `${out}/master.mp4`);
// Two passes at a fixed size keep the files light enough for a web page: about 7 MB and 4 MB.
for (const [name, size, rate, max] of [['t3x-film', '1920:1080', '1650k', '4500k'], ['t3x-film-720', '1280:720', '850k', '2400k']])
  for (const pass of ['1', '2'])
    ff('-i', `${out}/master.mp4`, '-an', '-vf', `scale=${size}:flags=lanczos`, '-c:v', 'libx264', '-preset', 'medium', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '90', '-b:v', rate, '-maxrate', max, '-bufsize', '6000k', '-pass', pass, '-passlogfile', `${out}/${name}`, ...(pass === '1' ? ['-f', 'null', '-'] : ['-movflags', '+faststart', `${out}/${name}.mp4`]));
for (const n of ['t3x-film.mp4', 't3x-film-720.mp4']) copyFileSync(`${out}/${n}`, `${media}/${n}`);
ff('-i', `${out}/poster.jpg`, '-vf', 'scale=1600:-2', '-c:v', 'libwebp', '-quality', '80', `${media}/t3x-poster.webp`);
console.log('done');
