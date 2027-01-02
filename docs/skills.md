# Skills

Upstream skills live in `.agents/skills/`. Their descriptions identify when to use
them. Keep downloaded skills unchanged; maintain project-specific rules in
[`AGENTS.md`](../AGENTS.md) and [topic documentation](README.md).

## Project overrides

`pr-review` is this project's own skill: edit it here, it is not in `skills-lock.json`.

Project requirements take precedence over upstream defaults. In Codex, use managed
worktree tools when a new worktree is needed; the `conventional-git` skill's
`.claude/worktrees/` location is not a project requirement.

The shop uses PaymentIntents with the Payment Element because the Payload
ecommerce plugin's Stripe adapter requires them; `stripe-best-practices`'
preference for Checkout Sessions and its latest-SDK default need an architecture
decision first (see [shop](shop.md)). Review and plan paths named by
`requesting-code-review`, such as `docs/superpowers/plans/`, are not project
requirements.

Where `modern-web-guidance` calls `npx -y modern-web-guidance@latest`, use the reviewed
version instead: `pnpm dlx modern-web-guidance@1.0.5` with the same arguments. `.mwgrc`
turns off its usage telemetry. Where it conflicts with [design tokens](design-tokens.md) or
[UI components](ui-components.md), the project rules win.

### Code graph

`graphify` answers questions about how files belong together from a local graph. Build it
once, and update it after changing code:

```sh
uv tool install 'graphifyy[sql]==0.9.134'
graphify extract . --code-only && GRAPHIFY_BACKEND=none graphify cluster-only .
graphify update .
```

Both commands read code on this computer only and need no key. `graphify-out/` stays out
of Git. Leave out the hooks that `graphify claude install` offers. The skill comes from
the package, not from the skills CLI, which would copy the whole program; update it with
`graphify install --project --platform agents`.

## Installation and updates

Install selected external skills from the repository root:

```sh
npx skills add <owner/repo> --skill <name> -a codex claude-code -y
```

If `npx` stops with `EBADDEVENGINES` because the local Node patch version differs
from `devEngines`, run the same command with `pnpm dlx skills` instead.

For a skill that Claude Code should list by itself, add `-a claude-code`; it links the
skill from `.claude/skills/`. Do not use `-g` or install entire skill bundles. Review selected upstream updates:

```sh
npx skills update <name> -p
```

Commit `.agents/skills/` and `skills-lock.json` together. Do not edit the lockfile
by hand: it records sources and hashes, while committed skill files preserve the
reviewed contents. Check skill discovery, lockfile consistency, links, and
formatting after changes.
