import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { buildSite, detectConfig } from "../eleventy.ts";
import {
  createRepo,
  enablePages,
  getUser,
  pushDir,
  repoExists,
  resolveToken,
  setPagesDomain,
} from "../github.ts";

export interface PublishOptions {
  repo?: string;
  domain?: string;
  branch?: string;
}

function bareDomain(value: string): string {
  return value
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
}

function sanitizeRepoName(name: string): string {
  return name.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "site";
}

function siteDomain(cwd: string): string | undefined {
  const p = join(cwd, "src", "_data", "site.json");
  if (!existsSync(p)) return undefined;
  try {
    const s = JSON.parse(readFileSync(p, "utf8")) as { url?: string };
    if (typeof s.url === "string" && s.url && !s.url.includes("example.com")) {
      return bareDomain(s.url);
    }
  } catch {
    // ignore malformed site.json
  }
  return undefined;
}

function printDnsInstructions(domain: string, owner: string): void {
  const isApex = !domain.startsWith("www.") && domain.split(".").length === 2;
  console.log(`\n  Point ${domain} at GitHub Pages — add these DNS records at your registrar:\n`);
  if (isApex) {
    for (const ip of ["185.199.108.153", "185.199.109.153", "185.199.110.153", "185.199.111.153"]) {
      console.log(`    A      @      ${ip}`);
    }
    console.log(`    CNAME  www    ${owner}.github.io.   (optional)`);
  } else {
    console.log(`    CNAME  ${domain}  ${owner}.github.io.`);
  }
  console.log(`\n  GitHub provisions HTTPS automatically once DNS resolves (a few minutes).`);
}

export async function publish(opts: PublishOptions = {}): Promise<void> {
  const cwd = process.cwd();
  if (!detectConfig(cwd)) {
    throw new Error(
      "this doesn't look like a Reef site (no Eleventy config). Run `reef init`, or cd into a site folder.",
    );
  }

  const branch = opts.branch ?? "gh-pages";
  const domain = bareDomain(opts.domain ?? siteDomain(cwd) ?? "");

  console.log(`\n  Authenticating with GitHub...`);
  const token = await resolveToken();
  const owner = await getUser(token);
  console.log(`  Signed in as ${owner}.`);

  // With a domain: a repo named after the domain, served at the root.
  // Without one: a project repo named after the folder, served at
  // <user>.github.io/<repo>/ — so we build with a matching pathPrefix.
  const repo = opts.repo ?? (domain ? domain : sanitizeRepoName(basename(cwd)));
  const pathPrefix = domain ? "/" : `/${repo}/`;

  console.log(`  Building site...`);
  const outDir = await buildSite(cwd, pathPrefix);
  if (domain) writeFileSync(join(outDir, "CNAME"), domain + "\n");

  if (await repoExists(token, owner, repo)) {
    console.log(`  Using existing repo ${owner}/${repo}.`);
  } else {
    console.log(`  Creating ${owner}/${repo} (public)...`);
    await createRepo(token, repo);
  }

  console.log(`  Publishing to ${owner}/${repo}@${branch}...`);
  await pushDir(token, owner, repo, outDir, branch);
  await enablePages(token, owner, repo, branch);
  if (domain) {
    try {
      await setPagesDomain(token, owner, repo, domain);
    } catch {
      // non-fatal — the CNAME file in the build is enough; domain can be set later
    }
  }

  console.log(`\n  Published.`);
  if (domain) {
    console.log(`  → https://${domain}`);
    printDnsInstructions(domain, owner);
  } else {
    console.log(`  → https://${owner}.github.io/${repo}/  (Pages takes a minute to build the first time)`);
  }
}
