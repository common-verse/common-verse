// Claude Code PostToolUse hook: starts the three reviews once a pull request exists.
import { readFileSync } from "node:fs";

const { tool_input, tool_response } = JSON.parse(readFileSync(0, "utf8"));
const command = tool_input?.command ?? "";
// `gh pr create`, or a write to the pulls endpoint; listing pull requests does not count.
const creates =
  /\bgh pr create\b/.test(command) ||
  (/\bgh api\b.*\/pulls(?![/\w])/s.test(command) &&
    /\s(-f|-F|--field|--raw-field|--input)\b|\bPOST\b/.test(command));
const url = JSON.stringify(tool_response ?? "").match(
  /https:\/\/github\.com\/common-verse\/common-verse\/pull\/\d+/,
)?.[0];

if (creates && url)
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PostToolUse",
        additionalContext: `${url} was created. Now review it with the pr-review skill: start ponytail-review, accessibility-review and security-review in parallel on its head commit and continue until they pass or three rounds are over.`,
      },
    }),
  );
