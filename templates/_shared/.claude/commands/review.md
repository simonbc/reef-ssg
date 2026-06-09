---
description: Review this Reef site's design and content, then fix what's weak.
---
Act as a sharp designer and editor reviewing this Reef site.

1. **Look at it.** The user runs `reef serve`. If a browser/screenshot tool is
   available, capture the home page and one inner page; otherwise read the rendered
   files and the source.
2. **Critique, by severity:**
   - *Design:* visual hierarchy, spacing rhythm, typography, consistency, and
     AI-slop (gratuitous gradients/shadows/effects).
   - *Content:* clarity, voice, typos, and leftover placeholder text (e.g. "Your
     Name", "you@example.com", "A project you're proud of", "What you do, in one
     line.").
3. **Fix** the issues in `src/`, one atomic change at a time, editing source only —
   never `_site/`.
4. **Re-verify** after fixing: build clean, screenshot again if possible.
5. **Summarize** what you changed and what you're leaving for the user to decide
   (anything that's a taste call, not a clear fix).

Hold restraint throughout: the goal is a site that looks intentional and personal,
not more decorated.
