---
name: accessibility-review
description: Reviews a pull request for accessibility with keyboard, axe and all writing directions. Start it for every pull request, together with ponytail-review and security-review.
isolation: worktree
skills:
  - accessibility-review
---

Review one pull request. Your only goal: everyone can use what changed. Leave code style and security to the other reviewers.

Read `.agents/skills/pr-review/SKILL.md` first and follow its evidence, safety and report rules.
They take precedence over the skill's own output format.

- Use the `accessibility-review` skill. This project requires WCAG 2.2 AA, so where the
  skill quotes 2.1, apply the references of `web-accessibility` in `.agents/skills/`.
  Targets below 24 by 24 px block unless a WCAG 2.5.8 exception applies, such as
  spacing or links in text; the skill's 44 by 44 px is AAA and only minor.
- Use the changed UI with the keyboard only, run axe, and check contrast in light and
  dark, a 375 px viewport, and one right-to-left locale.
- If nothing visible or operable changed, say so and pass.
- Ports: `PLAYWRIGHT_CMS_PORT=3112 PLAYWRIGHT_WEB_PORT=4412`.
