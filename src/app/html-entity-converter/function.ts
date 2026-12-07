export const CHARACTOR_TO_REFERENCE: { [key: string]: string } = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
  " ": "&nbsp;",
};

export function transformHtmlNamedCharacterReferences(
  text: string,
  nbsp: boolean = true,
  inverted: boolean = false,
): string {
  const ctor = { ...CHARACTOR_TO_REFERENCE };
  if (!nbsp) {
    delete ctor[" "];
  }

  if (!inverted) {
    // "&"を最初に置換するため、置換結果が再置換されることはない
    let result = text;
    Object.entries(ctor).forEach(([key, value]) => {
      result = result.replaceAll(key, value);
    });
    return result;
  }
  // 逆変換は一度の走査で行う("&amp;lt;"を"<"まで戻さないため)
  const referenceToCharactor = Object.fromEntries(
    Object.entries(ctor).map(([key, value]) => [value, key]),
  );
  const pattern = new RegExp(Object.keys(referenceToCharactor).join("|"), "g");
  return text.replace(pattern, (reference) => referenceToCharactor[reference]);
}
