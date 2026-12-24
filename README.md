# Portfolio of Mohammed Thayeeb Shariff

A static site built with [Astro](https://astro.build), TypeScript and [three.js](https://threejs.org), hosted free on Cloudflare.

**To publish it, follow [docs/HOSTING.md](docs/HOSTING.md).**

## Run it

Needs Node.js 22.23.4 or later.

```
npm install
npm run dev        # work on it, with live reload
npm run build      # production files in dist/
```

## Change the content

All text lives in `src/data`. Pages, search and the assistant update from it.

| To change | Edit |
| --- | --- |
| Headline, links, awards, certificates, public repositories | `src/data/profile.ts` |
| The three career stages, the month chart and roles | `src/data/career.ts` |
| Projects and case studies | `src/data/projects.ts` |
| EnSmart T3X showcase: features, requests, film text | `src/data/t3x.ts` |
| Skills and the projects behind them | `src/data/skills.ts` |
| "What are you hiring for?" evidence | `src/data/lenses.ts` |
| The resume download | Replace `public/cv/Mohammed-Thayeeb-Shariff-CV.pdf` |

Keep three rules. Say who did what, never sole credit for shared work. Publish only numbers you can prove. Leave out code, customer data, addresses, serial numbers and system names from work; `tests/unit/content.test.ts` catches the obvious ones.

## The 3D and the film

Everything you see is original and drawn by code in this repository.

| What | Where |
| --- | --- |
| The line on the first screen | `src/three/line.ts` |
| The 1,600 blocks in the career story | `src/three/cases.ts` |
| Shared colours, lights and shapes | `src/three/studio.ts` |
| The T3X film | `film/film.ts` |

Colour has one meaning everywhere: red is a fault, amber waits for a person, green is recovered.

The 3D loads after the text, runs only while it is on screen, and draws fewer pixels on slow machines. Visitors who prefer reduced motion, or whose browser has no 3D, get still pictures. If you change a scene, redraw them:

```
node scripts/stills.mjs                    # still pictures (needs ffmpeg)
node film/render.mjs --stills 5 20 32      # check a few film frames in film/out
node film/render.mjs                       # the whole film, about 15 minutes
node scripts/og.mjs http://localhost:8787  # the link preview, with "npx wrangler dev" running
```

**Using a real T3X recording instead.** With Enphase's approval, record it with made-up data, save it as `public/media/t3x-film.mp4` (under 25 MB) with a smaller copy as `t3x-film-720.mp4` and a picture as `t3x-poster.webp`, then change `note` and `transcript` in `src/data/t3x.ts`.

## How it is built

| Folder | What is in it |
| --- | --- |
| `src/pages` | One file per page. T3X has its own; `work/[slug].astro` makes the other case studies |
| `src/components` | Hero, career story, film player, diagrams, assistant |
| `src/lib/assistant` | Scripted answers, plus the switch to an AI model |
| `worker` | The optional AI endpoint |
| `tests` | Unit, browser and accessibility tests |

The content works without JavaScript. Security headers are in `public/_headers`.

## Test it

```
npm test              # unit tests
npm run test:e2e      # browser and accessibility tests, in Chrome (build first)
npm run verify        # everything
```

GitHub runs the same checks on every push, plus a vulnerability check and CodeQL.
