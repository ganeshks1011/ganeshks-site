import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Architecture guardrails (root AGENTS.md): pure logic stays
// framework-free, Pixi lives only in render/, no any shims.
const SRC = join(import.meta.dir, "..", "src");

function filesIn(dir: string): string[] {
  return readdirSync(join(SRC, dir))
    .filter((name) => name.endsWith(".ts"))
    .map((name) => join(SRC, dir, name));
}

function importsOf(path: string): string[] {
  const source = readFileSync(path, "utf8");
  return [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]!);
}

describe("architecture", () => {
  test("pure modules never import Pixi", () => {
    for (const dir of ["config", "core", "systems", "save", "game"]) {
      for (const file of filesIn(dir)) {
        expect(importsOf(file)).not.toContain("pixi.js");
      }
    }
  });

  test("pure logic has no DOM or storage access", () => {
    for (const dir of ["systems", "core"]) {
      for (const file of filesIn(dir)) {
        const source = readFileSync(file, "utf8");
        expect(source).not.toMatch(/\b(document|window|localStorage)\./);
      }
    }
  });

  test("no any extraction shims anywhere in src", () => {
    const dirs = ["app", "audio", "config", "core", "game", "input", "render", "save", "systems", "ui"];
    for (const dir of dirs) {
      for (const file of filesIn(dir)) {
        const source = readFileSync(file, "utf8");
        expect(source).not.toMatch(/:\s*any\b|__raw|@ts-nocheck|@ts-ignore/);
      }
    }
  });

  test("every feature module has an index.ts boundary", () => {
    const dirs = ["app", "audio", "config", "core", "game", "input", "render", "save", "systems", "ui"];
    for (const dir of dirs) {
      expect(filesIn(dir).some((file) => file.endsWith("index.ts"))).toBe(true);
    }
  });
});
