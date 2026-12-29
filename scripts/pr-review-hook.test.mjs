import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

const url = "https://github.com/common-verse/common-verse/pull/7";
const run = (command, stdout) =>
  spawnSync("node", ["scripts/pr-review-hook.mjs"], {
    encoding: "utf8",
    input: JSON.stringify({
      tool_input: { command },
      tool_response: { stdout },
    }),
  }).stdout;

test("a new pull request starts the reviews", () => {
  assert.match(run("git push && gh pr create --base dev", url), /pull\/7 was/);
  assert.match(
    run(
      "gh api repos/common-verse/common-verse/pulls -f title=x",
      JSON.stringify({ html_url: url }),
    ),
    /security-review/,
  );
});

test("other commands and failed attempts do not", () => {
  assert.equal(run("gh pr view 7", url), "");
  assert.equal(run("gh api repos/common-verse/common-verse/pulls", url), "");
  assert.equal(
    run(
      "gh api repos/common-verse/common-verse/pulls/7/comments -f body=x",
      url,
    ),
    "",
  );
  assert.equal(run("gh pr create --base dev", "aborted"), "");
});
