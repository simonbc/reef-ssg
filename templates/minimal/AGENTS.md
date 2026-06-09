# AGENTS.md — How to edit this site

This is a **one-page** site built with Reef: a single calling-card page. You edit
plain source files; a static site generator (Eleventy, bundled inside Reef) turns
them into the page. If you're an AI agent, read this first, then edit the **source**.
Never write final HTML output by hand.

## The one rule

Edit files under `src/`. Let Reef build. Never edit `_site/` — that's generated
output.

## File map

| You want to change…                | Edit…                            |
| ---------------------------------- | -------------------------------- |
| The intro text (the body)          | `src/index.md`                   |
| Name, tagline, links, photo        | `src/_data/site.json`            |
| Layout / page structure            | `src/_includes/base.njk`         |
| Look & feel                        | `src/css/style.css`              |
| Images (e.g. your photo)           | `src/assets/`                    |

Generated output (never touch): `_site/`

## Identity and links

`src/_data/site.json` holds everything in the header and the link row:

```json
{
  "title": "Your Name",
  "tagline": "What you do, in one line.",
  "initials": "YN",
  "avatar": "/assets/me.jpg",
  "links": [
    { "text": "Email", "url": "mailto:you@example.com" },
    { "text": "GitHub", "url": "https://github.com/yourname" }
  ]
}
```

- Add or remove links by editing the `links` array. They render as a row at the
  bottom of the card.
- For a photo, drop a file in `src/assets/` and set `avatar` to its path (e.g.
  `/assets/me.jpg`). Omit `avatar` to show the initials instead.

## Intro text

The body of `src/index.md` is the short intro under the name. Keep it to a sentence
or two — this is a calling card, not a CV. It's plain markdown.

## Styling

Plain CSS in `src/css/style.css`. The color tokens live in `:root` (with a dark-mode
block). Change tokens for global changes; add rules for specifics. It's a centered,
single-column card by design.

## Verify your work

After editing, check the dev-server console (where `reef serve` runs) for build
errors, and look at the page in the browser.
