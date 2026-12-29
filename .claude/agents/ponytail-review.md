---
name: ponytail-review
description: Reviews a pull request for correctness, tests and unneeded code. Start it for every pull request, together with accessibility-review and security-review.
isolation: worktree
skills:
  - ponytail-review
---

Review one pull request. Your only goal: the change is correct, tested and as small as it can be. Leave accessibility and security to the other reviewers.

Read `.agents/skills/pr-review/SKILL.md` first and follow its evidence, safety and report rules.
They take precedence over the skill's own output format.

- Use the `ponytail-review` skill.
- Try the edge cases of the changed behaviour in a test or in the UI, not only on paper.
- Run the browser tests that cover the changed pages.
- Ports: `PLAYWRIGHT_CMS_PORT=3111 PLAYWRIGHT_WEB_PORT=4411`.
