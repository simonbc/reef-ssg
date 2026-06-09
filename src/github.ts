import { rmSync } from "node:fs";
import { join } from "node:path";
import { readConfig, readCredentials, writeCredentials } from "./reef-home.ts";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function openBrowser(url: string): void {
  const cmd =
    process.platform === "darwin" ? "open" : process.platform === "win32" ? "start" : "xdg-open";
  try {
    Bun.spawn([cmd, url], { stdout: "ignore", stderr: "ignore" });
  } catch {
    // non-fatal: the URL is also printed for the user to open manually
  }
}

// ---- Auth -----------------------------------------------------------------

/** GitHub OAuth Device Flow. No client secret required (safe for a CLI). */
async function deviceFlowLogin(clientId: string, scope = "public_repo"): Promise<string> {
  const codeRes = await fetch("https://github.com/login/device/code", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json", "User-Agent": "reef" },
    body: JSON.stringify({ client_id: clientId, scope }),
  });
  const dc = (await codeRes.json()) as {
    device_code?: string;
    user_code?: string;
    verification_uri?: string;
    interval?: number;
    error_description?: string;
    error?: string;
  };
  if (!dc.device_code || !dc.user_code || !dc.verification_uri) {
    throw new Error(`GitHub device flow failed: ${dc.error_description ?? dc.error ?? "unknown error"}`);
  }

  console.log(`\n  Authorize Reef on GitHub:`);
  console.log(`    1. Your browser will open ${dc.verification_uri}`);
  console.log(`    2. Enter this code:  ${dc.user_code}\n`);
  openBrowser(dc.verification_uri);

  let interval = (dc.interval ?? 5) * 1000;
  const deadline = Date.now() + 15 * 60 * 1000;
  while (Date.now() < deadline) {
    await sleep(interval);
    const tokRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", "User-Agent": "reef" },
      body: JSON.stringify({
        client_id: clientId,
        device_code: dc.device_code,
        grant_type: "urn:ietf:params:oauth:grant-type:device_code",
      }),
    });
    const tok = (await tokRes.json()) as { access_token?: string; error?: string };
    if (tok.access_token) return tok.access_token;
    if (tok.error === "authorization_pending") continue;
    if (tok.error === "slow_down") {
      interval += 5000;
      continue;
    }
    throw new Error(`GitHub authorization failed: ${tok.error ?? "unknown error"}`);
  }
  throw new Error("GitHub authorization timed out.");
}

/** Borrow a token from the GitHub CLI if it's installed and logged in. */
function tokenFromGhCli(): string | undefined {
  try {
    const p = Bun.spawnSync(["gh", "auth", "token"]);
    if (p.exitCode === 0) {
      const t = p.stdout.toString().trim();
      if (t) return t;
    }
  } catch {
    // gh not installed
  }
  return undefined;
}

/**
 * Get a usable GitHub token. Order: saved credentials → device-flow OAuth
 * (if a client id is configured) → the gh CLI. Caches to ~/.reef/credentials.
 */
export async function resolveToken(): Promise<string> {
  const creds = readCredentials();
  if (typeof creds.github_token === "string" && creds.github_token) return creds.github_token;

  const config = readConfig();
  const clientId =
    process.env.REEF_GITHUB_CLIENT_ID ??
    (typeof config.github_client_id === "string" ? config.github_client_id : undefined);

  if (clientId) {
    const token = await deviceFlowLogin(clientId);
    writeCredentials({ ...creds, github_token: token });
    return token;
  }

  const ghToken = tokenFromGhCli();
  if (ghToken) {
    writeCredentials({ ...creds, github_token: ghToken });
    return ghToken;
  }

  throw new Error(
    "no GitHub auth available. Either:\n" +
      "    • set REEF_GITHUB_CLIENT_ID to a GitHub OAuth App (Device Flow) client id, or\n" +
      "    • install the GitHub CLI and run `gh auth login`.",
  );
}

// ---- REST API -------------------------------------------------------------

async function ghFetch(token: string, path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "reef",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.headers ?? {}),
    },
  });
}

export async function getUser(token: string): Promise<string> {
  const r = await ghFetch(token, "/user");
  if (!r.ok) throw new Error(`GitHub auth check failed (${r.status}). The token may be invalid or expired.`);
  const j = (await r.json()) as { login: string };
  return j.login;
}

export async function repoExists(token: string, owner: string, repo: string): Promise<boolean> {
  const r = await ghFetch(token, `/repos/${owner}/${repo}`);
  return r.ok;
}

export async function createRepo(token: string, name: string): Promise<void> {
  const r = await ghFetch(token, "/user/repos", {
    method: "POST",
    body: JSON.stringify({ name, private: false, description: "Built with Reef", auto_init: false }),
  });
  if (!r.ok) throw new Error(`couldn't create repo "${name}" (${r.status}): ${await r.text()}`);
}

export async function enablePages(
  token: string,
  owner: string,
  repo: string,
  branch: string,
): Promise<void> {
  const body = JSON.stringify({ source: { branch, path: "/" } });
  const r = await ghFetch(token, `/repos/${owner}/${repo}/pages`, { method: "POST", body });
  if (r.ok || r.status === 409) return; // 409 = Pages already enabled
  // Already configured but with a different source → update it.
  const u = await ghFetch(token, `/repos/${owner}/${repo}/pages`, { method: "PUT", body });
  if (u.ok) return;
  throw new Error(`couldn't enable GitHub Pages (${r.status}): ${await r.text()}`);
}

export async function setPagesDomain(
  token: string,
  owner: string,
  repo: string,
  cname: string,
): Promise<void> {
  // Best effort — HTTPS enforcement can't be set until the cert is issued.
  await ghFetch(token, `/repos/${owner}/${repo}/pages`, {
    method: "PUT",
    body: JSON.stringify({ cname }),
  });
}

// ---- Push -----------------------------------------------------------------

/** Force-push the contents of `dir` to `branch` of owner/repo. */
export async function pushDir(
  token: string,
  owner: string,
  repo: string,
  dir: string,
  branch: string,
): Promise<void> {
  const remote = `https://x-access-token:${token}@github.com/${owner}/${repo}.git`;
  const redact = (s: string) => s.replaceAll(token, "***");

  const git = async (args: string[]): Promise<void> => {
    const p = Bun.spawn(["git", ...args], { cwd: dir, stdout: "pipe", stderr: "pipe" });
    if ((await p.exited) !== 0) {
      const err = await new Response(p.stderr).text();
      throw new Error(`git ${args[0]} failed: ${redact(err).trim()}`);
    }
  };

  rmSync(join(dir, ".git"), { recursive: true, force: true });
  await git(["init", "-q"]);
  await git(["checkout", "-q", "-B", branch]);
  await git(["add", "-A"]);
  await git([
    "-c",
    "user.email=reef@localhost",
    "-c",
    "user.name=Reef",
    "commit",
    "-q",
    "-m",
    "Publish via Reef",
  ]);
  await git(["push", "-q", "-f", remote, branch]);
  rmSync(join(dir, ".git"), { recursive: true, force: true });
}
