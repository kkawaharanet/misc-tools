// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  calculateSize,
  getDirectoryName,
  getFileExtension,
  getFileName,
  getFileNameWithoutExtension,
  SizeOption,
  Svg,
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
    ["/path/to/image.backup.svg", "image.backup"],
    ["C:\\path\\to\\file.svg", "file"],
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

describe("calculateSize (境界値)", () => {
  type Size = { width: number; height: number };
  test.each([
    // 縦長の元画像で片方のみ指定
    [
      { width: 50, height: 100 },
      { mode: "size", width: 25 },
      { width: 25, height: 50 },
    ],
    [
      { width: 50, height: 100 },
      { mode: "size", height: 300 },
      { width: 150, height: 300 },
    ],
    // 小数倍率
    [
      { width: 100, height: 50 },
      { mode: "scale", scale: 0.5 },
      { width: 50, height: 25 },
    ],
    [
      { width: 101, height: 51 },
      { mode: "scale", scale: 1.5 },
      { width: 152, height: 77 },
    ],
    // 不正な倍率は1倍にフォールバック
    [
      { width: 100, height: 50 },
      { mode: "scale", scale: -2 },
      { width: 100, height: 50 },
    ],
    [
      { width: 100, height: 50 },
      { mode: "scale", scale: 0 },
      { width: 100, height: 50 },
    ],
    [
      { width: 100, height: 50 },
      { mode: "scale", scale: Infinity },
      { width: 100, height: 50 },
    ],
    // 小数サイズは四捨五入
    [
      { width: 100, height: 50 },
      { mode: "size", width: 33.6, height: 20.4 },
      { width: 34, height: 20 },
    ],
    // 負の値は未指定扱い
    [
      { width: 100, height: 50 },
      { mode: "size", width: -10, height: 40 },
      { width: 80, height: 40 },
    ],
    // 元サイズが不明(0)な場合は指定値で正方形
    [
      { width: 0, height: 0 },
      { mode: "size", width: 100 },
      { width: 100, height: 100 },
    ],
    [
      { width: 0, height: 0 },
      { mode: "size", height: 80 },
      { width: 80, height: 80 },
    ],
    [
      { width: 0, height: 0 },
      { mode: "size", width: 100, height: 80 },
      { width: 100, height: 80 },
    ],
    [
      { width: 0, height: 0 },
      { mode: "scale", scale: 2 },
      { width: 0, height: 0 },
    ],
  ] as [Size, SizeOption, Size][])(
    "%o + %o → %o",
    (original, option, expected) => {
      expect(calculateSize(original.width, original.height, option)).toEqual(
        expected,
      );
    },
  );
});

describe("Svg.create", () => {
  const drawImage = vi.fn();

  beforeEach(() => {
    // jsdomはSVGの読み込み・canvas描画に対応していないためモックする
    class MockImage {
      width = 100;
      height = 50;
      onload: (() => void) | null = null;
      set src(_: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    vi.stubGlobal("Image", MockImage);
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock");
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage,
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
      "data:image/png;base64,mock",
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    drawImage.mockClear();
  });

  test("既定では等倍で変換する", async () => {
    const svg = await Svg.create("icon.svg", "<svg></svg>");
    expect(svg.canvas.width).toBe(100);
    expect(svg.canvas.height).toBe(50);
    expect(svg.pngUrl).toBe("data:image/png;base64,mock");
    expect(svg.svgUrl).toBe("blob:mock");
    expect(svg.text).toBe("<svg></svg>");
    expect(svg.blob.type).toBe("image/svg+xml");
  });

  test.each([
    [{ mode: "scale", scale: 3 }, 300, 150],
    [{ mode: "size", width: 40 }, 40, 20],
    [{ mode: "size", width: 10, height: 10 }, 10, 10],
  ] as [SizeOption, number, number][])(
    "%o のときcanvasが%d×%dになる",
    async (option, width, height) => {
      const svg = await Svg.create("icon.svg", "<svg></svg>", option);
      expect(svg.canvas.width).toBe(width);
      expect(svg.canvas.height).toBe(height);
      expect(drawImage).toHaveBeenCalledWith(svg.image, 0, 0, width, height);
    },
  );

  test.each([
    ["icon.svg", "icon.png"],
    ["image.backup.svg", "image.backup.png"],
    ["noext", "noext.png"],
  ])("ファイル名 %s → %s", async (name, expected) => {
    const svg = await Svg.create(name, "<svg></svg>");
    expect(svg.name).toBe(expected);
  });
});
