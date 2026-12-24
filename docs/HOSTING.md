# Host the site for free

**Before you publish:** the site names internal Enphase tools and gives usage numbers. Get your manager's written OK first. A public site can be copied and archived, so taking it down later may not remove it.

You need two free accounts: [GitHub](https://github.com) and [Cloudflare](https://dash.cloudflare.com/sign-up). No card, domain or server.

## Option A: online in five minutes, no code

Good for a first look. Uses `portfolio-ready-to-upload.zip`.

1. In the Cloudflare dashboard open **Workers & Pages**.
2. Choose **Create application**, then **Get started**, then **Drag and drop your files**.
3. Give it a name and drag in the zip.
4. Choose **Deploy site**.

Your address is shown at the end and finishes in `pages.dev`. To update, choose **Create a new deployment** and drag in a new build.

Cloudflare cannot convert this kind of project to automatic updates later. For that, use option B, which creates a separate project.

## Option B: updates itself from GitHub (recommended)

### 1. Put the code on GitHub

Install [Node.js 22 or later](https://nodejs.org) and [Git](https://git-scm.com). To update a copy that is already on GitHub, copy the new files over your existing folder, replacing everything, then run this inside it:

```
git config user.email "thayeebshariff9211@gmail.com"
git add -A
git commit -m "Redesign"
git push
```

To look at the site on your own computer first, run `npm install` and then `npm run dev`.

### 2. Connect Cloudflare

1. In the Cloudflare dashboard open **Workers & Pages** and choose **Create application**.
2. Choose **GitHub**, sign in, and pick `portfolio`.
3. Settings:

| Setting | Value |
| --- | --- |
| Project name | `portfolio` (it must match `name` in `wrangler.jsonc`, or the build fails) |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

4. Choose **Save and Deploy**.

Your address looks like `https://portfolio.<your-account>.workers.dev`, with HTTPS included. From now on every push to `main` publishes itself.

### 3. Tell the site its own address

Needed for Google and for previews when you share the link on LinkedIn.

1. Copy the address from step 2.
2. Open the project, then **Settings**, **Build**, **Build variables and secrets**.
3. Add `SITE_URL` with your address and no slash at the end.
4. Run the build again.

Then add the address to LinkedIn, your Linktree and your CV.

## Turn on the AI model (optional)

By default the assistant looks answers up from the site and says no AI is running. To have a model write the answers:

1. Add the build variable `PUBLIC_ASSISTANT_PROVIDER` with the value `workers-ai`.
2. Change the deploy command to `npx wrangler deploy -c wrangler.ai.jsonc`.
3. Run the build again. The label on the Ask page changes by itself.

There is no API key. The model runs in your Cloudflare account, only sees this site's text, and is limited to 8 questions a minute per visitor. If the free daily allowance runs out, visitors get the scripted answers.

This option has been checked with a simulated model and a trial deployment, not with a live one. Ask it the eight suggested questions yourself before sharing the link.

## What is free

| Item | Free allowance |
| --- | --- |
| Page views | Unlimited, because every page is a static file |
| Builds | 3,000 minutes a month. This site takes about a minute or two |
| AI model, if turned on | 10,000 "neurons" a day, by estimate several hundred questions |
| GitHub checks | Free for public repositories |

Checked against Cloudflare's documentation in December 2026.

## If something goes wrong

| Problem | Fix |
| --- | --- |
| Build fails with a name error | Make the Cloudflare project name and `name` in `wrangler.jsonc` the same |
| Build fails on the Node version | Keep the `.node-version` file, or set the build variable `NODE_VERSION` to `22.23.4` |
| The film does not play on an iPhone | Wait for the loading percentage. The free host sends whole files only, so the player downloads the film (4 to 7 MB) before it starts |
| LinkedIn shows no picture | Set `SITE_URL`, rebuild, then refresh the link in LinkedIn's Post Inspector |
| A GitHub check is red | Open it on the **Actions** tab. Cloudflare publishes separately, so the site can be live while a check is failing |
