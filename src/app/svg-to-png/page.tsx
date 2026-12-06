import { Flex, Link, RadioGroup, Text, TextField } from "@radix-ui/themes";
import { DragEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { SizeOption, Svg } from "./function";
import styles from "./page.module.css";

export default function SvgToPng() {
  const { t } = useTranslation();
  const dropzoneRef = useRef<HTMLDivElement>(null);
  const [svgs, setSvgs] = useState<Svg[]>([]);
  const [sizeMode, setSizeMode] = useState<SizeOption["mode"]>("scale");
  const [scale, setScale] = useState(1);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");

  function getSizeOption(): SizeOption {
    if (sizeMode === "scale") {
      return { mode: "scale", scale };
    }
    return {
      mode: "size",
      width: width === "" ? undefined : parseInt(width),
      height: height === "" ? undefined : parseInt(height),
    };
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    dropzoneRef.current?.classList.add(styles.dragover);
  }

  function handleDragLeave(event: DragEvent) {
    event.preventDefault();
    dropzoneRef.current?.classList.remove(styles.dragover);
  }

  async function handleDrop(event: DragEvent) {
    event.preventDefault();
    dropzoneRef.current?.classList.remove(styles.dragover);

    const files = Array.from(event.dataTransfer.files);
    const svgFiles = files.filter((file) => file?.type === "image/svg+xml");
    const svgTexts = await Promise.all(
      svgFiles.map((svgFile) => svgFile.text()),
    );
    const sizeOption = getSizeOption();
    const svgs = await Promise.all(
      svgTexts.map((text, index) =>
        Svg.create(svgFiles[index].name, text, sizeOption),
      ),
    );
    setSvgs(svgs);
  }

  return (
    <>
      <title>{t("svgToPng")}</title>
      <p className={styles.header}>{t("svgToPngDescription")}</p>
      <Flex direction="column" gap="3" p="3">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={styles.dropzone}
          ref={dropzoneRef}
        >
          {t("dropSvgFiles")}
        </div>
        <RadioGroup.Root
          value={sizeMode}
          onValueChange={(v) => setSizeMode(v as SizeOption["mode"])}
        >
          <Flex direction="column" gap="2">
            <Flex gap="2" align="center">
              <Text as="label" size="2">
                <Flex gap="2" align="center">
                  <RadioGroup.Item value="scale" />
                  {t("magnification")}
                </Flex>
              </Text>
              <TextField.Root
                type="number"
                min={1}
                value={scale}
                onChange={(e) => setScale(parseInt(e.target.value))}
                disabled={sizeMode !== "scale"}
                aria-label={t("magnification")}
                style={{ width: "80px" }}
              />
            </Flex>
            <Flex gap="2" align="center" wrap="wrap">
              <Text as="label" size="2">
                <Flex gap="2" align="center">
                  <RadioGroup.Item value="size" />
                  {t("size")}
                </Flex>
              </Text>
              <Text as="label" size="2">
                <Flex gap="2" align="center">
                  {t("width")}
                  <TextField.Root
                    type="number"
                    min={1}
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    disabled={sizeMode !== "size"}
                    style={{ width: "100px" }}
                  >
                    <TextField.Slot side="right">px</TextField.Slot>
                  </TextField.Root>
                </Flex>
              </Text>
              <Text as="label" size="2">
                <Flex gap="2" align="center">
                  {t("height")}
                  <TextField.Root
                    type="number"
                    min={1}
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    disabled={sizeMode !== "size"}
                    style={{ width: "100px" }}
                  >
                    <TextField.Slot side="right">px</TextField.Slot>
                  </TextField.Root>
                </Flex>
              </Text>
              <Text size="1" color="gray">
                {t("keepAspectRatioHint")}
              </Text>
            </Flex>
          </Flex>
        </RadioGroup.Root>
        {svgs.length >= 1 && <p>{t("clickImageToDownload")}</p>}
        <Flex wrap="wrap" gap="3">
          {svgs.map((svg, index) => (
            <Link
              href={svg.pngUrl}
              download={svg.name}
              key={svg.name}
              className={styles.preview}
            >
              <img src={svg.pngUrl} alt={index.toString()} height={100} />
              <span className={styles.size}>
                {svg.canvas.width} × {svg.canvas.height}
              </span>
            </Link>
          ))}
        </Flex>
      </Flex>
    </>
  );
}
