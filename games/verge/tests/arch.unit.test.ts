import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Architecture boundaries: pure logic must not reach for the DOM,
// canvas, storage or the renderer. That is what keeps the game
// extensible and the renderer swappable.

const srcRoot = join(import.meta.dir, "..", "src");

function filesIn(folder: string): string[] {
  return readdirSync(join(srcRoot, folder))
    .filter((name) => name.endsWith(".ts"))
    .map((name) => join(srcRoot, folder, name));
}

const bannedInPureLogic = [
  "document.",
  "window.",
  "localStorage",
  "requestAnimationFrame",
  "from \"../render\"",
  "from \"../ui\"",
  "from \"../input\"",
  "from \"../audio\"",
  "from \"../save\"",
];

describe("architecture boundaries", () => {
  test("systems, core, config and game stay pure", () => {
    for (const folder of ["systems", "core", "config", "game"]) {
      for (const file of filesIn(folder)) {
        const source = readFileSync(file, "utf8");
        for (const banned of bannedInPureLogic) {
          expect(source.includes(banned)).toBe(false);
        }
      }
    }
  });

  test("no any shims anywhere in src", () => {
    const folders = [
      "config", "core", "systems", "game", "render",
      "ui", "input", "audio", "save", "app",
    ];
    for (const folder of folders) {
      for (const file of filesIn(folder)) {
        const source = readFileSync(file, "utf8");
        expect(/:\s*any\b/.test(source)).toBe(false);
        expect(source.includes("__raw")).toBe(false);
      }
    }
  });
});
