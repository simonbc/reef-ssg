---
description: Add a new blog post to this Reef site.
argument-hint: [post title]
---
Add a new blog post to this Reef site. Title: $ARGUMENTS

1. If no title was given above, ask for one (and any notes or the topic).
2. Create `src/posts/<slug>.md`, where `<slug>` is a kebab-case version of the
   title. Front matter:

   ```
   ---
   title: <the title>
   description: <one-line summary, optional>
   date: <today's date, YYYY-MM-DD>
   ---
   ```

3. Draft the body in the user's voice. If you don't have enough to go on, ask for a
   few notes, or write a short draft for them to edit. Markdown only.
4. Do **not** edit the nav or the writing index — the post appears at `/writing/`
   automatically (it's in the `posts` collection).
5. Verify the build (check the `reef serve` console) and give the user the new post's
   URL.
