import { describe, expect, test } from "vitest";
import { textSorted } from "./function";

describe("textSorted", () => {
  test.each([
    ["b\na\nc", false, "a\nb\nc"],
    ["b\na\nc", true, "c\nb\na"],
    // 空行は除去する
    ["b\n\na\n", false, "a\nb"],
    // 文字コード順(大文字が先)
    ["b\nB\na", false, "B\na\nb"],
    // 数字も文字列として比較する
    ["10\n9\n1", false, "1\n10\n9"],
    ["a\na\nb", false, "a\na\nb"],
    ["", false, ""],
  ])("%j (desc=%s) → %j", (input, desc, expected) => {
    expect(textSorted(input, desc)).toBe(expected);
  });
});
