function filePathToArray(filePath: string) {
  return filePath.split("/").flatMap((f) => f.split("\\"));
}

export function getFileName(filePath: string) {
  return filePathToArray(filePath).slice(-1)[0];
}

export function getFileExtension(filePath: string) {
  const fileName = getFileName(filePath);
  if (!fileName.includes(".")) {
    return "";
  }
  return fileName.split(".").at(-1)!;
}

export function getFileNameWithoutExtension(filePath: string) {
  const fileName = getFileName(filePath);
  if (!fileName.includes(".")) {
    return fileName;
  }
  return fileName.slice(0, fileName.lastIndexOf("."));
}

export function getDirectoryName(filePath: string, windows?: boolean) {
  return filePathToArray(filePath)
    .slice(0, -1)
    .join(windows ? "\\" : "/");
}

export type SizeOption =
  | { mode: "scale"; scale: number }
  | { mode: "size"; width?: number; height?: number };

function isPositive(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value) && value > 0;
}

/**
 * 出力サイズを計算する
 * 幅・高さの片方のみ指定された場合は縦横比を維持する
 * @param originalWidth 元の幅
 * @param originalHeight 元の高さ
 * @param option サイズ指定
 * @returns 出力サイズ
 */
export function calculateSize(
  originalWidth: number,
  originalHeight: number,
  option: SizeOption,
): { width: number; height: number } {
  if (option.mode === "scale") {
    const scale = isPositive(option.scale) ? option.scale : 1;
    return {
      width: Math.round(originalWidth * scale),
      height: Math.round(originalHeight * scale),
    };
  }
  const { width, height } = option;
  if (isPositive(width) && isPositive(height)) {
    return { width: Math.round(width), height: Math.round(height) };
  }
  // 元サイズが不明(0など)な場合は縦横比を計算できないため、指定値で正方形にする
  const hasAspectRatio =
    isPositive(originalWidth) && isPositive(originalHeight);
  if (!hasAspectRatio && (isPositive(width) || isPositive(height))) {
    const side = Math.round((isPositive(width) ? width : height)!);
    return { width: side, height: side };
  }
  if (isPositive(width)) {
    return {
      width: Math.round(width),
      height: Math.round((originalHeight * width) / originalWidth),
    };
  }
  if (isPositive(height)) {
    return {
      width: Math.round((originalWidth * height) / originalHeight),
      height: Math.round(height),
    };
  }
  return { width: originalWidth, height: originalHeight };
}

export class Svg {
  constructor(
    public readonly name: string,
    public readonly text: string,
    public readonly blob: Blob,
    public readonly svgUrl: string,
    public readonly canvas: HTMLCanvasElement,
    public readonly image: HTMLImageElement,
    public readonly pngUrl: string,
  ) {}

  /**
   * オブジェクトを生成する
   * @param name ファイル名
   * @param text SVGテキスト
   * @param sizeOption サイズ指定(倍率または縦横サイズ)
   * @returns オブジェクト
   */
  public static async create(
    name: string,
    text: string,
    sizeOption: SizeOption = { mode: "scale", scale: 1 },
  ): Promise<Svg> {
    return new Promise((resolve) => {
      const blob = new Blob([text], { type: "image/svg+xml" });
      const svgUrl = URL.createObjectURL(blob);
      const canvas = document.createElement("canvas");
      const image = new Image();
      image.onload = () => {
        const { width, height } = calculateSize(
          image.width,
          image.height,
          sizeOption,
        );
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL("image/png");
        resolve(
          new Svg(
            getFileNameWithoutExtension(name) + ".png",
            text,
            blob,
            svgUrl,
            canvas,
            image,
            pngUrl,
          ),
        );
      };
      image.src = svgUrl;
    });
  }
}
