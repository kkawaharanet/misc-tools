import { describe, expect, test } from "vitest";
import { removeSafelink } from "./function";

const SAFELINK =
  "https://jpn01.safelinks.protection.outlook.com/?url=https%3A%2F%2Fexample.com%2Fpath%3Fa%3D1%26b%3D2&data=xxx&reserved=0";

describe("removeSafelink", () => {
  test("url パラメータをデコードして返す", () => {
    expect(removeSafelink(SAFELINK)).toBe("https://example.com/path?a=1&b=2");
  });

  test("前後の空白を無視する", () => {
    expect(removeSafelink(`  ${SAFELINK}  `)).toBe(
      "https://example.com/path?a=1&b=2",
    );
  });

  test("1行目のみを対象とする", () => {
    expect(removeSafelink(`${SAFELINK}\nhttps://other.example.com`)).toBe(
      "https://example.com/path?a=1&b=2",
    );
  });

  test("url パラメータが無い場合はnullを返す", () => {
    expect(removeSafelink("https://example.com/?data=xxx")).toBeNull();
  });

  test.each(["", "not a url", "\nhttps://example.com/?url=x"])(
    "URLとして不正な入力は例外を投げる: %j",
    (input) => {
      expect(() => removeSafelink(input)).toThrow(TypeError);
    },
  );
});
