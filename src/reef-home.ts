import { homedir } from "node:os";
import { join } from "node:path";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Reef's own data lives here — never in a site repo.
export const REEF_HOME = join(homedir(), ".reef");
const CREDENTIALS = join(REEF_HOME, "credentials.json");
const CONFIG = join(REEF_HOME, "config.json");

function ensureHome(): void {
  if (!existsSync(REEF_HOME)) mkdirSync(REEF_HOME, { recursive: true });
}

function readJson(path: string): Record<string, unknown> {
  if (!existsSync(path)) return {};
  try {
    return JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function readCredentials(): Record<string, unknown> {
  return readJson(CREDENTIALS);
}

export function writeCredentials(creds: Record<string, unknown>): void {
  ensureHome();
  writeFileSync(CREDENTIALS, JSON.stringify(creds, null, 2) + "\n");
  try {
    chmodSync(CREDENTIALS, 0o600); // tokens: owner read/write only
  } catch {
    // best effort (e.g. on filesystems without POSIX perms)
  }
}

export function readConfig(): Record<string, unknown> {
  return readJson(CONFIG);
}

export function writeConfig(config: Record<string, unknown>): void {
  ensureHome();
  writeFileSync(CONFIG, JSON.stringify(config, null, 2) + "\n");
}
