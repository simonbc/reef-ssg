import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, resolve, basename } from "node:path";

const TEMPLATES_ROOT = join(import.meta.dir, "..", "..", "templates");

export interface InitOptions {
  dir?: string;
  template?: string;
  title?: string;
  tagline?: string;
  domain?: string;
  yes?: boolean;
}

function availableTemplates(): string[] {
  return readdirSync(TEMPLATES_ROOT).filter(
    (n) => !n.startsWith("_") && statSync(join(TEMPLATES_ROOT, n)).isDirectory(),
  );
}

function ask(question: string, def: string): string {
  const label = def ? `${question} [${def}]` : `${question}`;
  const answer = prompt(`  ${label}:`);
  return (answer ?? "").trim() || def;
}

function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "YN";
  if (parts.length === 1) return (parts[0] ?? "").slice(0, 2).toUpperCase();
  const first = parts[0] ?? "";
  const last = parts[parts.length - 1] ?? "";
  return ((first[0] ?? "") + (last[0] ?? "")).toUpperCase();
}

function normalizeDomain(domain: string): string {
  const d = domain.trim().replace(/\/+$/, "");
  if (!d) return d;
  return /^https?:\/\//.test(d) ? d : `https://${d}`;
}

export async function init(opts: InitOptions = {}): Promise<void> {
  const interactive = !opts.yes && Boolean(process.stdin.isTTY);

  let template = opts.template;
  let { title, tagline, domain } = opts;

  if (interactive) {
    console.log(`\n  Let's set up your site. Press Enter to accept the default.\n`);
    if (!template) template = ask(`Starter template (${availableTemplates().join(" / ")})`, "default");
    if (title === undefined) title = ask("Your name / site title", "Your Name");
    if (tagline === undefined) tagline = ask("Tagline (one line)", "What you do, in one line.");
    if (domain === undefined) domain = ask("Domain for publishing later (optional)", "");
    console.log("");
  }

  template = template ?? "default";
  if (!availableTemplates().includes(template)) {
    console.error(`reef init: unknown template "${template}".`);
    console.error(`Available: ${availableTemplates().join(", ")}`);
    process.exit(1);
  }
  const templateDir = join(TEMPLATES_ROOT, template);

  const dest = resolve(opts.dir ?? ".");
  const name = basename(dest);

  if (existsSync(dest) && readdirSync(dest).length > 0) {
    console.error(`reef init: "${dest}" already exists and isn't empty.`);
    console.error(`Pick an empty folder, e.g.  reef init my-site`);
    process.exit(1);
  }

  mkdirSync(dest, { recursive: true });
  cpSync(templateDir, dest, { recursive: true });

  // Overlay shared files (e.g. the .claude/ skills) onto every scaffold.
  const sharedDir = join(TEMPLATES_ROOT, "_shared");
  if (existsSync(sharedDir)) cpSync(sharedDir, dest, { recursive: true });

  // Write the answers into the scaffold so the user starts with *their* site.
  if (title || tagline || domain) {
    const sitePath = join(dest, "src", "_data", "site.json");
    if (existsSync(sitePath)) {
      const site = JSON.parse(readFileSync(sitePath, "utf8"));
      if (title) {
        site.title = title;
        site.author = title;
        site.initials = initialsFrom(title);
      }
      if (tagline) site.tagline = tagline;
      if (domain) site.url = normalizeDomain(domain);
      writeFileSync(sitePath, JSON.stringify(site, null, 2) + "\n");
    }
  }

  const here = opts.dir && opts.dir !== "." ? `cd ${name} && ` : "";
  console.log(`  Scaffolded a new Reef site (${template}) in ${dest}\n`);
  console.log(`  Next:\n`);
  console.log(`    ${here}reef serve\n`);
  console.log(`  Then open http://localhost:8080 and point your agent at the`);
  console.log(`  folder — or edit the files in src/ by hand. They're yours.\n`);
}
