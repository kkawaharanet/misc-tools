import { describe, expect, test } from "vitest";
import {
  calculateSize,
  getDirectoryName,
  getFileExtension,
  getFileName,
  getFileNameWithoutExtension,
  SizeOption,
} from "./function";

describe("getFileName", () => {
  test.each([
    ["/path/to/file.svg", "file.svg"],
    ["C:\\path\\to\\file.svg", "file.svg"],
    ["file.svg", "file.svg"],
  ])("%s → %s", (input, expected) => {
    expect(getFileName(input)).toBe(expected);
  });
});

describe("getFileExtension", () => {
  test.each([
    ["/path/to/file.svg", "svg"],
    ["/path/to/file.tar.gz", "gz"],
    ["/path/to/image.backup.svg", "svg"],
    ["/path/to/file", ""],
  ])("%s → %s", (input, expected) => {
    expect(getFileExtension(input)).toBe(expected);
  });
});

describe("getFileNameWithoutExtension", () => {
  test.each([
    ["/path/to/file.svg", "file"],
    ["/path/to/file", "file"],
  ])("%s → %s", (input, expected) => {
    expect(getFileNameWithoutExtension(input)).toBe(expected);
  });
});

describe("getDirectoryName", () => {
  test.each([
    ["/path/to/file.svg", false, "/path/to"],
    ["C:\\path\\to\\file.svg", true, "C:\\path\\to"],
    ["file.svg", false, ""],
  ])("%s (windows=%s) → %s", (input, windows, expected) => {
    expect(getDirectoryName(input, windows)).toBe(expected);
  });
});

describe("calculateSize", () => {
  test.each([
    [
      { mode: "scale", scale: 2 },
      { width: 200, height: 100 },
    ],
    [
      { mode: "scale", scale: NaN },
      { width: 100, height: 50 },
    ],
    [
      { mode: "size", width: 300, height: 400 },
      { width: 300, height: 400 },
    ],
    [
      { mode: "size", width: 300 },
      { width: 300, height: 150 },
    ],
    [
      { mode: "size", height: 25 },
      { width: 50, height: 25 },
    ],
    [
      { mode: "size", width: 33 },
      { width: 33, height: 17 },
    ],
    [{ mode: "size" }, { width: 100, height: 50 }],
    [
      { mode: "size", width: 0, height: NaN },
      { width: 100, height: 50 },
    ],
  ] as [SizeOption, { width: number; height: number }][])(
    "%o → %o",
    (option, expected) => {
      expect(calculateSize(100, 50, option)).toEqual(expected);
    },
  );
});
