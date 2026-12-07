import { describe, expect, test } from "vitest";
import { toReversed } from "./function";

describe("toReversed", () => {
  test.each([
    ["a\nb\nc", "c\nb\na"],
    ["a", "a"],
    ["", ""],
    // 空行も1行として扱う
    ["a\n\nb", "b\n\na"],
    ["a\nb\n", "\nb\na"],
  ])("%j → %j", (input, expected) => {
    expect(toReversed(input)).toBe(expected);
  });
});
