import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

test("only uncommitted code runs Knip, and findings go back once", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "knip-hook-"));
  t.after(() => rmSync(cwd, { recursive: true }));
  const git = (...args) => execFileSync("git", args, { cwd });
  const stop = (stop_hook_active = false) =>
    spawnSync("node", ["scripts/knip-hook.mjs"], {
      encoding: "utf8",
      input: JSON.stringify({ cwd, stop_hook_active }),
    });
  writeFileSync(
    join(cwd, "package.json"),
    JSON.stringify({ scripts: { knip: "echo Unused files && exit 1" } }),
  );
  git("init", "-q");
  git("add", ".");
  git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "test");
  assert.equal(stop().status, 0);

  writeFileSync(join(cwd, "leftover.ts"), "");
  const found = stop();
  assert.equal(found.status, 2);
  assert.match(found.stderr, /Unused files/);
  assert.equal(stop(true).status, 0);
});
