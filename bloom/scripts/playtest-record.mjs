// Validate a playtest record against the template (PR-171/107/109):
// required fields present and filled, evidence class is a real
// session (never headless), verdict named. Exit 1 on gaps.
//
//   node scripts/playtest-record.mjs plan/tech/records/<file>.md
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const REQUIRED_FIELDS = [
  "Build tag", "Device", "Evidence class", "Session minutes",
  "Checklist", "Felt good", "Confused", "Changed next", "Verdict",
];

export function validateRecord(text) {
  const failures = [];
  for (const field of REQUIRED_FIELDS) {
    const match = text.match(new RegExp(`^- ${field}:\\s*(.*)$`, "m"));
    if (!match) failures.push(`missing field: ${field}`);
    else if (!match[1].trim()) failures.push(`empty field: ${field}`);
  }
  const evidence = text.match(/^- Evidence class:\s*(.*)$/m)?.[1] ?? "";
  if (/headless|scripted|bot/i.test(evidence)) {
    failures.push("evidence class: headless is not a playtest (PR-107)");
  }
  if (evidence && !/device|fresh-player|ganesh/i.test(evidence)) {
    failures.push(`evidence class unrecognised: ${evidence}`);
  }
  const verdict = text.match(/^- Verdict:\s*(.*)$/m)?.[1] ?? "";
  if (verdict && !/pass|fail|blocked/i.test(verdict)) {
    failures.push(`verdict must be pass/fail/blocked: ${verdict}`);
  }
  return failures;
}

const isMain = process.argv[1]
  && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: node scripts/playtest-record.mjs <record.md>");
    process.exit(2);
  }
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const failures = validateRecord(readFileSync(join(root, file), "utf8"));
  if (failures.length) {
    console.error("playtest record FAIL:\n  " + failures.join("\n  "));
    process.exit(1);
  }
  console.log(`playtest record complete: ${file}`);
}
