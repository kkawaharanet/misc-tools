import { describe, expect, test } from "vitest";
import { spaceTrimmed } from "./function";

describe("spaceTrimmed", () => {
  test.each([
    ["  a  \n\tb\t", "a\nb"],
    // 全角スペースも除去する
    ["\u3000a\u3000", "a"],
    // 行中の空白は維持する
    [" a b ", "a b"],
    // 行数(空行)は維持する
    ["a\n  \nb\n", "a\n\nb\n"],
    ["", ""],
  ])("%j → %j", (input, expected) => {
    expect(spaceTrimmed(input)).toBe(expected);
  });
});
