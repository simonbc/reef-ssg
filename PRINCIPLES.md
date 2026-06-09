# Reef Principles

Reef is a way to build and own a personal website with AI, without handing your
work, your address, or your independence to a commercial platform.

Most AI website builders use AI to abstract ownership away and replace it with a new
landlord: their cloud, their model, their format, their lock-in. Reef does the
opposite. It uses AI to make ownership *achievable*. It lowers the barrier to
self-hosting and hand-rolling your own site without removing the ownership that makes
it yours. AI as leverage for independence, not a substitute for it.

This is an indieweb tool with an indieAI spine.

## The needle

There is a real tension at the center of this project: **ownership and ease pull in
opposite directions.** Owning something requires understanding it, and every layer
you hide to make a tool "easy" is a layer the user no longer owns or can change.

Reef's entire job is to thread that needle: **use AI to teach and scaffold
ownership, never to hide it.** When ease and ownership conflict, we choose ownership
and spend AI to make that ownership less painful. A tool that makes you dependent to
make you comfortable has failed, no matter how good it feels.

## What we believe

1. **You own the output.** Your site is plain files, markdown, CSS, HTML, in a
   folder in your own git repo. No database, no proprietary format, no "export"
   button because there is nothing to export from. If Reef vanished tomorrow, your
   site keeps working and you can still edit every line by hand.

2. **You own the address.** Your site lives on your domain, not a subdomain of ours.
   Publishing puts *your* name on the web.

3. **You are not beholden to one AI.** The model is swappable: a local model on your
   own machine, or any cloud model with your own key. AI is a tool you point at your
   project, not a landlord you rent it from.

4. **AI builds your capacity, it does not replace it.** Reef explains what it
   changed, keeps the files in front of you, and shows the diff. You should
   understand your site a little more each session, not less. Editing by hand is
   always a first-class path, never a fallback.

5. **The generator builds; the AI edits the inputs.** A static site generator owns
   all output. The AI only ever edits source (content, templates, styles). It never
   hand-writes final HTML. Every change is deterministic, reviewable, and reversible.

6. **Resilient by construction.** Static files on a host you choose. Nothing to run,
   nothing to patch, nothing that silently breaks when a service changes its terms.

7. **Forkable all the way down.** Reef itself is open and inspectable. The editing
   contract (`AGENTS.md`) is yours to read and rewrite. No magic you cannot open up.

8. **Small and legible over big and clever.** Few moving parts. A person can hold the
   whole thing in their head. Complexity is a tax on ownership.

## Who Reef is for

People who want a digital home they control and are willing to tinker a little:
writers, makers, hobbyists, the small-web and indieweb crowd, anyone who misses the
personal web. People for whom "your files, your domain, your model" reads as a
feature, not jargon.

## Who Reef is not for

People who want a hands-off black box and never want to see a file. That is a real
need, and commercial builders serve it well. Reef is not trying to be the *easiest*
way to get a website. It is trying to be the most *yours*.

## What Reef will never do

- Lock your content in a proprietary format or a database.
- Put your site on our subdomain by default.
- Require a specific commercial AI to function.
- Hide your files from you to look simpler.
- Add a runtime or server that your site depends on to render.

## How we decide

When a design call is unclear, choose the option that leaves the user **owning more
and understanding more**, even when it is slightly less convenient. Then use AI to
buy back the convenience. Ownership is the constraint; ease is the optimization.
