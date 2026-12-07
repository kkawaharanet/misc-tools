import { describe, expect, test } from "vitest";
import { transformHtmlNamedCharacterReferences } from "./function";

describe("transformHtmlNamedCharacterReferences", () => {
  test.each([
    [
      `<a href="x">Tom & Jerry's</a>`,
      "&lt;a&nbsp;href=&quot;x&quot;&gt;Tom&nbsp;&amp;&nbsp;Jerry&apos;s&lt;/a&gt;",
    ],
    ["&lt;", "&amp;lt;"],
    ["", ""],
    ["abc", "abc"],
  ])("エンコード: %s → %s", (input, expected) => {
    expect(transformHtmlNamedCharacterReferences(input)).toBe(expected);
  });

  test("nbsp=falseのとき空白を変換しない", () => {
    expect(transformHtmlNamedCharacterReferences("a & b", false)).toBe(
      "a &amp; b",
    );
  });

  test.each([
    [
      "&lt;a&nbsp;href=&quot;x&quot;&gt;Tom&nbsp;&amp;&nbsp;Jerry&apos;s&lt;/a&gt;",
      `<a href="x">Tom & Jerry's</a>`,
    ],
    // 二重にデコードしない
    ["&amp;lt;", "&lt;"],
    ["&amp;amp;", "&amp;"],
    // 対象外の文字参照はそのまま
    ["&copy; &unknown;", "&copy; &unknown;"],
  ])("デコード: %s → %s", (input, expected) => {
    expect(transformHtmlNamedCharacterReferences(input, true, true)).toBe(
      expected,
    );
  });

  test("nbsp=falseのとき&nbsp;をデコードしない", () => {
    expect(
      transformHtmlNamedCharacterReferences("a&nbsp;&amp;", false, true),
    ).toBe("a&nbsp;&");
  });

  test.each([`<p class="a">&amp; 'x'</p>`, "&&&;;;", "&lt;&gt;"])(
    "エンコード→デコードで元に戻る: %s",
    (input) => {
      const encoded = transformHtmlNamedCharacterReferences(input);
      expect(transformHtmlNamedCharacterReferences(encoded, true, true)).toBe(
        input,
      );
    },
  );
});
