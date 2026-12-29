// Claude Code PostToolUse hook: starts the three reviews once a pull request exists.
import { readFileSync } from "node:fs";

const { tool_input, tool_response } = JSON.parse(readFileSync(0, "utf8"));
const command = tool_input?.command ?? "";
const output = JSON.stringify(tool_response ?? "");
const links = output.match(
  /https:\/\/github\.com\/common-verse\/common-verse\/pull\/\d+/g,
);
// Only at the start of a command: the words may also appear in a comment or a search.
const start = String.raw`(?:^|[\n;&|(])\s*`;
const cli = new RegExp(`${start}gh pr (?:create|new)\\b`).test(command);
const api =
  new RegExp(`${start}gh api\\b[^;&|]*/pulls(?![/\\w])`).test(command) &&
  /\s(-f|-F|--field|--raw-field|--input)\b|\bPOST\b/.test(command) &&
  !/\bGET\b/.test(command);
// The CLI prints the new link last; an API response starts with it.
const url = cli ? links?.at(-1) : links?.[0];

if ((cli || api) && url && !output.includes("already exists"))
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PostToolUse",
        additionalContext: `${url} was created. Now review it with the pr-review skill: start ponytail-review, accessibility-review and security-review in parallel on its head commit and continue until they pass or three rounds are over.`,
      },
    }),
  );
