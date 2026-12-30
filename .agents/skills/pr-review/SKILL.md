---
name: pr-review
description: Reviews a pull request with three isolated agents (ponytail, accessibility, security) that prove their findings, then loops with the developer for at most three rounds. Use after creating a pull request, or for "review this PR" and /pr-review.
---

# Pull request review

Three reviewers check every pull request before it is ready to merge. Each has one
goal and works alone: it gets the diff and the acceptance criteria, never the
developer's summary or another reviewer's findings.

| Agent (`.claude/agents/`) | Goal                                      | Skill                  |
| ------------------------- | ----------------------------------------- | ---------------------- |
| `ponytail-review`         | Correct, simple, tested, no unneeded code | `ponytail-review`      |
| `accessibility-review`    | Usable for everyone, in every locale      | `accessibility-review` |
| `security-review`         | No way to reach data or actions of others | `security-review`      |

`security-review` ships with Claude Code. The other two are in `.agents/skills/`.

## Rounds

A Claude Code hook (`scripts/pr-review-hook.mjs`) tells the agent to use this
skill as soon as it has created a pull request. For pull requests created another way,
run `/pr-review <number>`.

1. The developer runs `pnpm check` and the affected tests, opens the pull request and
   starts all three reviewers at the same time with the commit to review and the
   acceptance criteria.
2. The developer checks each finding against the code, then fixes it or rejects it
   with a reason. A proving test joins the pull request with the fix.
3. All three check again, each from its own point of view: its open findings, the
   fixes, and what the fixes touch. The reviewer decides whether a finding is closed,
   also when the developer rejected it.
4. The review passes when no reviewer has a blocking finding left. After three
   rounds it stops, and the user decides on what is still open.

GitHub Copilot also comments on pull requests, on its own and again after a push. Before
the merge, read its open comments and treat them like findings: check each against the
code, then fix it or say why not. It can be wrong, and the merge does not wait for it if it
has not commented. Tell the user which comments stay open.

## Evidence

A finding counts only with proof that someone else can repeat:

- **Steps** or a command, starting from the reviewed commit.
- **Expected** and **actual** result.
- **Proof**: the output of a failing test, or for anything a visitor or editor can
  see or do, the problem reproduced in the running UI with a screenshot.

Prefer a failing test. Use a Playwright test for browser behaviour and Vitest for
logic. When a test cannot show the problem, for example a visual fault, reproduce it
in the UI. Reading the code is enough only for code that should not exist: name the
search that shows it is unused or duplicated.

A suspicion without proof goes under "Not proven" and never blocks.

- **Blocking**: wrong behaviour, a security or data problem, a WCAG 2.2 AA failure,
  or risky logic without a test.
- **Minor**: everything else. It does not hold up the pull request.

Each reviewer also runs the browser tests in `tests/e2e/` that cover the change from
its own point of view, and says which ones. If none applies, it says why.

## Running safely side by side

Each reviewer works in its own Git worktree, so builds and tests do not collide:

1. `git checkout --detach <commit>`, then `pnpm install --frozen-lockfile`.
2. Use the ports from the agent file:
   `PLAYWRIGHT_CMS_PORT=<port> PLAYWRIGHT_WEB_PORT=<port> pnpm test:e2e <file>`.
   The defaults 3001 and 4321 belong to the user's development servers.
3. The browser tests use the mock CMS. Check CMS, database and shop behaviour on the
   [real stack](../../../docs/testing.md#real-stack) with a separate, empty database. Never use the
   development database, the deployed site or live keys.
4. Save test files and screenshots outside the repository and give their paths.
   Restore the worktree and stop every process you started.

Reviewers do not change the pull request. Never check out a fork's pull request without
the user's approval, because hooks and scripts in it would run; read it with `gh pr diff`.

## Report

1. **Verdict**: passed, or the numbers of the blocking findings.
2. **Findings**: number, blocking or minor, `file:line`, steps, expected, actual,
   proof, smallest fix.
3. **Checked**: browser tests and UI steps with their result.
4. **Not proven** and **not checked**, with the reason.
