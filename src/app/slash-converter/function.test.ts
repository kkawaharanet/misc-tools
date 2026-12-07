import { describe, expect, test } from "vitest";
import { ConvertSlashMode, convertSlash } from "./function";

describe("convertSlash", () => {
  test.each([
    ["C:\\path\\to\\file", "backSlashToSlash", "C:/path/to/file"],
    ["/path/to/file", "slashToBackSlash", "\\path\\to\\file"],
    ["C:\\\\path\\\\to", "doubleBackSlashToSlash", "C:/path/to"],
    // 単一のバックスラッシュは変換しない
    ["a\\b", "doubleBackSlashToSlash", "a\\b"],
    ["path//to//file", "doubleSlashToSlash", "path/to/file"],
    ["a/b", "doubleSlashToSlash", "a/b"],
    ["", "backSlashToSlash", ""],
  ] as [string, ConvertSlashMode, string][])(
    "%j (%s) → %j",
    (input, mode, expected) => {
      expect(convertSlash(input, mode)).toBe(expected);
    },
  );
});
