# Portfolio of Mohammed Thayeeb Shariff

A static site built with [Astro](https://astro.build) and TypeScript, hosted free on Cloudflare.

**To publish it, follow [docs/HOSTING.md](docs/HOSTING.md).**

## Run it

Needs Node.js 22.23.4 or later.

```
npm install
npm run dev        # work on it, with live reload
npm run build      # production files in dist/
npm run preview    # look at the production files
```

## Change the content

All text lives in `src/data`. Pages, search and the assistant update from it.

| To change | Edit |
| --- | --- |
| Name, links, awards, certificates, public repositories | `src/data/profile.ts` |
| Career chart, milestones and roles | `src/data/career.ts` |
| Projects and case studies | `src/data/projects.ts` |
| Skills and the projects behind them | `src/data/skills.ts` |
| "What are you hiring for?" evidence | `src/data/lenses.ts` |
| The CV download | Replace `public/cv/Mohammed-Thayeeb-Shariff-CV.pdf` |

When a new month matters, add a line to `months` in `career.ts`. The chart is drawn for 17 months, so also remove the oldest or change the `17` in `CareerArray.astro` and the content test.

Keep three rules. Say who did what, never sole credit for shared work. Publish only numbers you can prove. Leave out code, customer data, addresses, serial numbers and system names from work; `tests/unit/content.test.ts` catches the obvious ones.

## How it is built

| Folder | What is in it |
| --- | --- |
| `src/pages` | One file per page. `work/[slug].astro` makes every case study |
| `src/components` | Career chart, case study blocks, assistant |
| `src/lib/assistant` | Scripted answers, plus the switch to an AI model |
| `worker` | The optional AI endpoint |
| `tests` | Unit, browser and accessibility tests |

Pages are plain HTML with small scripts, so the content works without JavaScript. Security headers are in `public/_headers`.

To use another AI provider, write a file like `src/lib/assistant/remote.ts`, register it in `index.ts`, and keep the key in the Worker, never in the browser.

## Test it

```
npm test                          # unit tests
npx playwright install chromium   # once
npm run test:e2e                  # browser and accessibility tests (build first)
npm run verify                    # everything
```

GitHub runs the same checks on every push, plus a vulnerability check and CodeQL.
