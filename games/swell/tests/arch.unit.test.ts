import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Architecture guardrails (root AGENTS.md): pure logic stays
// framework-free, canvas lives only in render/, no any shims.
const SRC = join(import.meta.dir, "..", "src");
const MODULES = [
  "app",
  "audio",
  "config",
  "core",
  "game",
  "input",
  "render",
  "save",
  "systems",
  "ui",
];

function filesIn(dir: string): string[] {
  return readdirSync(join(SRC, dir))
    .filter((name) => name.endsWith(".ts"))
    .map((name) => join(SRC, dir, name));
}

describe("architecture", () => {
  test("no framework imports anywhere in src", () => {
    for (const dir of MODULES) {
      for (const file of filesIn(dir)) {
        const source = readFileSync(file, "utf8");
        expect(source).not.toMatch(/from "(pixi\.js|phaser|kaplay)"/);
      }
    }
  });

  test("pure logic has no DOM, canvas or storage access", () => {
    for (const dir of ["systems", "core", "game"]) {
      for (const file of filesIn(dir)) {
        const source = readFileSync(file, "utf8");
        expect(source).not.toMatch(
          /\b(document|window|localStorage|CanvasRenderingContext2D)\b/,
        );
      }
    }
  });

  test("canvas context type appears only in render/ and app/", () => {
    for (const dir of MODULES) {
      if (dir === "render" || dir === "app") continue;
      for (const file of filesIn(dir)) {
        expect(readFileSync(file, "utf8")).not.toContain(
          "CanvasRenderingContext2D",
        );
      }
    }
  });

  test("no any extraction shims anywhere in src", () => {
    for (const dir of MODULES) {
      for (const file of filesIn(dir)) {
        const source = readFileSync(file, "utf8");
        expect(source).not.toMatch(/:\s*any\b|__raw|@ts-nocheck|@ts-ignore/);
      }
    }
  });

  test("every feature module has an index.ts boundary", () => {
    for (const dir of MODULES) {
      expect(filesIn(dir).some((file) => file.endsWith("index.ts"))).toBe(
        true,
      );
    }
  });
});
