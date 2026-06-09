# AGENTS.md — How to edit this site

This site is built with **Reef**: you edit plain source files, and a static site
generator (Eleventy, bundled inside Reef) turns them into the final pages. If you're
an AI agent (Claude Code, Codex, a local model, ...), read this first, then edit the
**source**. Never write final HTML output by hand.

## The one rule

Edit files under `src/`. Let Reef build. Never edit `_site/` — that's generated
output. If you're about to write a full `<!doctype html>` page as content, stop and
edit a template or a markdown file instead.

## File map

| You want to change…              | Edit…                              |
| -------------------------------- | ---------------------------------- |
| Page text / content              | markdown files like `src/*.md`     |
| Add a blog post                  | new `.md` in `src/posts/`          |
| Site name, tagline, nav, author  | `src/_data/site.json`              |
| Page layout / shared HTML        | `src/_includes/*.njk` (Nunjucks)   |
| Styling / look & feel            | `src/css/style.css` (plain CSS)    |
| Images / downloads               | `src/assets/`                      |

Generated output (never touch): `_site/`

## Content pages

Each page is a `.md` file under `src/` with YAML front matter:

```markdown
---
layout: base.njk        # required — the template that wraps the page
title: Projects         # used in <title> and nav highlighting
description: Short blurb # optional — meta description
permalink: /projects/   # optional — omit for a filename-based URL
---

# Heading

Body in markdown.
```

A new page = a new `.md` file. To add it to the top nav, also add an entry to `nav`
in `src/_data/site.json`.

## Blog posts (the `posts` collection)

The blog lives at `/writing/`. Posts are markdown files in `src/posts/`, and they
appear on the Writing page automatically — don't hand-list them.

To add a post, create one `.md` in `src/posts/`:

```markdown
---
title: My post title
description: Short blurb (optional)
date: 2025-06-08        # required — drives ordering and the shown date
---

Body in markdown.
```

No nav edit, no index edit. It's wired by `src/posts/posts.json` (applies the post
layout, the `posts` tag, and the `/writing/<slug>/` permalink) and listed by
`src/writing.md`.

## Styling

Plain CSS in `src/css/style.css`. The color/spacing tokens live in `:root` (with a
dark-mode block). Prefer changing tokens for global changes; add rules for specifics.

## Verify your work

After editing, check the dev-server console (where `reef serve` runs) for build
errors. Bad Nunjucks or malformed front matter breaks the build — read the error and
fix the source you just changed.
