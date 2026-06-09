# Reef

Build and own a personal website with AI.

Reef scaffolds, serves, and (soon) publishes a static site. You bring your own agent
— Claude Code, Codex, a local model — and describe what you want. The agent edits
plain source files; a bundled static site generator turns them into your site. Every
change is a readable diff in files you fully own. No lock-in, no platform, no account.

Reef itself is not an AI builder. It's the small tool around the agent: it removes
the parts the agent can't do (scaffold, preview, publish) and stays out of the rest.

## Quick start

```bash
reef init my-site      # scaffold a tasteful starter (no SSG knowledge needed)
cd my-site
reef serve             # live-reloading preview at http://localhost:8080
```

Pick a starter with `--template`:

```bash
reef init my-site --template minimal   # a centered one-page "calling card"
reef init my-site                      # default: a résumé-style personal site + blog
```

Then point your agent at the folder — *"add an about section", "warmer colors", "a
post about X"* — and watch it reload. Or edit the files in `src/` by hand. They're
yours either way.

## Commands

| Command | What it does |
| --- | --- |
| `reef init [dir]` | Scaffold a new site (Eleventy input + an editing contract) |
| `reef serve` | Start the bundled Eleventy dev server with live reload |
| `reef publish` | Deploy to your own domain *(coming soon)* |

The SSG (Eleventy) is bundled inside Reef, so a scaffolded site has no dependencies
of its own — nothing to `npm install`, no config to learn.

## What you get

A scaffolded site is just plain files:

```
src/
  _includes/   layouts/partials (Nunjucks)
  _data/       site.json — name, tagline, nav
  *.md         content pages
  posts/       blog posts (auto-listed)
  css/         plain CSS, light/dark by default
  assets/      images, downloads
AGENTS.md      how any agent should edit this site
```

`AGENTS.md` ships in every scaffold — it's the contract that lets Claude, Codex, or a
local model edit the source reliably without breaking the build.

## Why

See [PRINCIPLES.md](PRINCIPLES.md). Short version: use AI to make ownership
*achievable*, not to replace it with a new landlord. Your files, your domain, your
model.

## Develop Reef

Reef is written in TypeScript and run with [Bun](https://bun.sh/).

```bash
bun install
bun bin/reef.ts init /tmp/demo && cd /tmp/demo && bun ~/path/to/reef/bin/reef.ts serve
bun run compile        # build a single self-contained `reef` binary
```

## Status

`init` and `serve` work today. `publish` (build → static host → your domain + TLS) is
next. The `site/` folder in this repo is the maintainer's own site, built with Reef
(dogfood).

## Requirements

[Bun](https://bun.sh/) 1.0+. The bundled Eleventy needs nothing else.
