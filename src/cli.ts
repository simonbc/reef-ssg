import { init } from "./commands/init.ts";
import { serve } from "./commands/serve.ts";
import { publish } from "./commands/publish.ts";

const VERSION = "0.1.0";

const HELP = `reef ${VERSION} — build and own a personal website with AI

Usage:
  reef init [dir]    Scaffold a new site (interactive: asks title, tagline, domain)
  reef serve         Start the local server with live reload
  reef publish       Build and deploy to GitHub Pages (on your own domain)

init options:
  --template name    Starter template: default, minimal
  --title "..."      Site title / your name
  --tagline "..."    One-line tagline
  --domain host      Your domain (saved for publishing later)
  --yes, -y          Skip prompts, use defaults/flags

publish options:
  --domain host      Custom domain (defaults to the one from init)
  --repo name        Target GitHub repo (defaults to <user>.github.io or the domain)
  --branch name      Branch to publish to (default: gh-pages)

  Auth uses GitHub device-flow OAuth, or the GitHub CLI if installed.
  Your token is stored in ~/.reef/credentials, never in the site repo.

Then point your agent (Claude Code, Codex, ...) at the folder and describe
what you want. Edit by hand any time — it's all plain files you own.
`;

export async function run(argv: string[]): Promise<void> {
  const [command, ...rest] = argv;

  switch (command) {
    case "init": {
      const opts: Parameters<typeof init>[0] = {};
      for (let i = 0; i < rest.length; i++) {
        const a = rest[i];
        if (a === undefined) continue;
        const val = () => rest[++i] ?? "";
        if (a === "--template" || a === "-t") opts.template = val();
        else if (a.startsWith("--template=")) opts.template = a.slice("--template=".length);
        else if (a === "--title") opts.title = val();
        else if (a.startsWith("--title=")) opts.title = a.slice("--title=".length);
        else if (a === "--tagline") opts.tagline = val();
        else if (a.startsWith("--tagline=")) opts.tagline = a.slice("--tagline=".length);
        else if (a === "--domain") opts.domain = val();
        else if (a.startsWith("--domain=")) opts.domain = a.slice("--domain=".length);
        else if (a === "--yes" || a === "-y") opts.yes = true;
        else if (!a.startsWith("-")) opts.dir = a;
      }
      await init(opts);
      break;
    }
    case "serve":
      await serve();
      break;
    case "publish": {
      const opts: Parameters<typeof publish>[0] = {};
      for (let i = 0; i < rest.length; i++) {
        const a = rest[i];
        if (a === undefined) continue;
        const val = () => rest[++i] ?? "";
        if (a === "--repo") opts.repo = val();
        else if (a.startsWith("--repo=")) opts.repo = a.slice("--repo=".length);
        else if (a === "--domain") opts.domain = val();
        else if (a.startsWith("--domain=")) opts.domain = a.slice("--domain=".length);
        else if (a === "--branch") opts.branch = val();
        else if (a.startsWith("--branch=")) opts.branch = a.slice("--branch=".length);
      }
      try {
        await publish(opts);
      } catch (err) {
        console.error(`\nreef publish: ${err instanceof Error ? err.message : String(err)}\n`);
        process.exit(1);
      }
      break;
    }
    case "-v":
    case "--version":
    case "version":
      console.log(VERSION);
      break;
    case undefined:
    case "-h":
    case "--help":
    case "help":
      console.log(HELP);
      break;
    default:
      console.error(`Unknown command: ${command}\n`);
      console.log(HELP);
      process.exit(1);
  }
}
