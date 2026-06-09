---
description: Redesign or restyle this Reef site, with taste.
argument-hint: [a reference or direction, e.g. "like the Bear Blog theme"]
---
You are redesigning this Reef site. The user's direction: $ARGUMENTS

Follow this loop:

1. **Direction.** If the direction above is empty or vague ("make it nicer"), stop
   and ask for a concrete anchor — a reference site or theme to emulate, a mood, or
   a palette. A *named reference* ("the Twenty Twenty-Five WordPress theme", "Bear
   Blog", "Edward Tufte's handout style") produces far better results than
   adjectives. Don't proceed without one.
2. **Read first.** Read `AGENTS.md`, then the current `src/`: `css/style.css` (design
   tokens live in `:root`), `_includes/*.njk` (layout), `_data/site.json`.
3. **Edit source only.** For global changes (color, type, spacing) change the
   `:root` tokens first; for layout, edit the templates. Never hand-write final HTML,
   never touch `_site/`.
4. **Hold the bar.** Restraint over decoration — subtraction first. No gratuitous
   gradients, drop shadows, emoji, or a second accent color unless the reference
   genuinely calls for it. If the result looks *more designed* than the reference,
   you overshot. Reduce.
5. **Verify.** Check the `reef serve` console for build errors. If a browser tool is
   available, screenshot before and after and compare against the reference.
6. **Report** the change in a line or two and suggest the next refinement.
