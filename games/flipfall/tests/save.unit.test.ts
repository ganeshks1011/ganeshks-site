import { describe, expect, test } from "bun:test";
import {
  SAVE_KEYS,
  SaveRepository,
  memoryStorage,
  parseCount,
  parseMuted,
} from "../src/save";

describe("save schema (legacy keys are a compatibility contract)", () => {
  test("keys match the original single-file game", () => {
    expect(SAVE_KEYS).toEqual({
      best: "flipfall:best",
      games: "flipfall:games",
      muted: "flipfall:muted",
    });
  });

  test("existing best survives the move to games/flipfall", () => {
    const repo = new SaveRepository(
      memoryStorage({ "flipfall:best": "17", "flipfall:games": "42", "flipfall:muted": "true" }),
    );
    expect(repo.snapshot).toEqual({ best: 17, games: 42, muted: true });
  });

  test("corrupt values fall back to defaults", () => {
    expect(parseCount("not json")).toBe(0);
  });

  test("negative counts clamp to zero", () => {
    expect(parseCount("-5")).toBe(0);
  });

  test("fractional counts floor", () => {
    expect(parseCount("7.9")).toBe(7);
  });

  test("only true mutes", () => {
    expect(parseMuted('"yes"')).toBe(false);
  });
});

describe("save repository", () => {
  test("recordScore only raises the best", () => {
    const repo = new SaveRepository(memoryStorage({ "flipfall:best": "10" }));
    expect(repo.recordScore(4)).toBe(false);
  });

  test("recordScore persists a new best in legacy format", () => {
    const storage = memoryStorage();
    const repo = new SaveRepository(storage);
    repo.recordScore(12);
    expect(storage.getItem("flipfall:best")).toBe("12");
  });

  test("run starts increment games", () => {
    const repo = new SaveRepository(memoryStorage());
    expect(repo.recordRunStart()).toBe(1);
  });

  test("mute persists", () => {
    const storage = memoryStorage();
    new SaveRepository(storage).setMuted(true);
    expect(storage.getItem("flipfall:muted")).toBe("true");
  });
});
