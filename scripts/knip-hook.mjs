// Claude Code Stop hook: sends unused code back to the agent before it finishes.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const { cwd, stop_hook_active } = JSON.parse(readFileSync(0, "utf8"));
// The agent already had its chance to respond; never keep it in a loop.
if (stop_hook_active) process.exit(0);

const git = (...args) =>
  execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
const root = git("rev-parse", "--show-toplevel");
// Uncommitted work only: a clean checkout of someone else's branch must not run its code.
// CI checks what is committed.
// This does not make checking out a fork safe: its hooks could differ too.
const changed = [
  git("diff", "--name-only", "HEAD"),
  git("ls-files", "--others", "--exclude-standard", "--full-name", root),
].join("\n");
if (!/\.(ts|tsx|mjs|js|svelte|astro)$|package\.json$/m.test(changed))
  process.exit(0);

const { status, stdout } = spawnSync("pnpm", ["--silent", "knip"], {
  cwd: root,
  encoding: "utf8",
});
// Knip exits with 1 for findings and 2 when it could not run. Unresolved imports alone
// mean that the generated CMS types are missing.
if (status === 1 && /Unused|Unlisted/.test(stdout)) {
  console.error(
    `Knip found unused code:\n${stdout}\nRemove what this change left behind. Keep anything unfinished work still needs and say so.`,
  );
  process.exit(2);
}
