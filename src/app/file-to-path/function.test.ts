import { describe, expect, test } from "vitest";
import { buildTreeView } from "./function";

describe("buildTreeView", () => {
  test("ディレクトリを先に、インデント付きで表示する", () => {
    expect(
      buildTreeView(["/a/b.txt", "/e.txt", "/a/c/d.txt", "/a/c/e.txt"]),
    ).toBe(
      ["a/", "  c/", "    d.txt", "    e.txt", "  b.txt", "e.txt"].join("\n"),
    );
  });

  test("同じ種類同士は名前順に並べる", () => {
    expect(buildTreeView(["/z.txt", "/B.txt", "/a.txt"])).toBe(
      "a.txt\nB.txt\nz.txt",
    );
  });

  test("先頭・連続するスラッシュを無視する", () => {
    expect(buildTreeView(["a//b.txt", "/a/c.txt"])).toBe(
      "a/\n  b.txt\n  c.txt",
    );
  });

  test("重複するパスは1つにまとめる", () => {
    expect(buildTreeView(["/a.txt", "/a.txt"])).toBe("a.txt");
  });

  test("空の配列は空文字を返す", () => {
    expect(buildTreeView([])).toBe("");
  });
});
