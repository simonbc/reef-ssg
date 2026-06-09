import { detectConfig, resolveEleventyBin } from "../eleventy.ts";

/**
 * Start Eleventy's dev server against the site in the current folder.
 * Eleventy is bundled with reef, so the user's site needs no install of its own.
 */
export async function serve(): Promise<void> {
  const cwd = process.cwd();

  const config = detectConfig(cwd);
  if (!config) {
    console.error(`reef serve: this doesn't look like a Reef site (no Eleventy config).`);
    console.error(`Run  reef init  first, or cd into a site folder.`);
    process.exit(1);
  }

  const eleventyBin = await resolveEleventyBin();

  console.log(`\n  Starting Reef — open the "Server at" URL below (http://localhost:8080`);
  console.log(`  by default, or another port if 8080 is busy).`);
  console.log(`  Edit src/ (or ask your agent to) — the page reloads automatically.`);
  console.log(`  Ctrl-C to stop.\n`);

  const proc = Bun.spawn([process.execPath, eleventyBin, "--serve", "--port=8080", `--config=${config}`], {
    cwd,
    stdout: "inherit",
    stderr: "inherit",
    stdin: "inherit",
  });

  await proc.exited;
}
