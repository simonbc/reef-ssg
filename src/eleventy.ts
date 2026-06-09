import { existsSync } from "node:fs";
import { join, dirname } from "node:path";

const CONFIG_NAMES = ["eleventy.config.mjs", "eleventy.config.js", ".eleventy.js"];

export function detectConfig(cwd: string): string | undefined {
  return CONFIG_NAMES.find((f) => existsSync(join(cwd, f)));
}

/** Resolve the Eleventy CLI bundled inside reef's own dependencies. */
export async function resolveEleventyBin(): Promise<string> {
  const pkgJson = Bun.resolveSync("@11ty/eleventy/package.json", import.meta.dir);
  const pkg = (await Bun.file(pkgJson).json()) as { bin?: string | Record<string, string> };
  const binRel = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.eleventy;
  if (!binRel) throw new Error("couldn't locate the bundled Eleventy. Try reinstalling reef.");
  return join(dirname(pkgJson), binRel);
}

/**
 * One-shot build of the site in `cwd`. Returns the output directory.
 * `pathPrefix` (e.g. "/my-site/") makes the site work under a sub-path, which is
 * needed when publishing to a GitHub project repo served at <user>.github.io/<repo>/.
 */
export async function buildSite(cwd: string, pathPrefix?: string): Promise<string> {
  const config = detectConfig(cwd);
  if (!config) throw new Error("this doesn't look like a Reef site (no Eleventy config).");
  const bin = await resolveEleventyBin();
  const args = [bin, `--config=${config}`];
  if (pathPrefix && pathPrefix !== "/") args.push(`--pathprefix=${pathPrefix}`);
  const proc = Bun.spawn([process.execPath, ...args], {
    cwd,
    stdout: "inherit",
    stderr: "inherit",
  });
  if ((await proc.exited) !== 0) throw new Error("the site build failed — fix the errors above and retry.");
  return join(cwd, "_site");
}
