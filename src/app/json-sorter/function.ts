const TYPE_ORDER = ["null", "boolean", "number", "string", "array", "object"];

function jsonTypeOf(value: any): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

/**
 * JSONの値を比較する
 * 型が異なる場合は null → boolean → number → string → array → object の順とし、
 * 同じ型の場合、数値は数値として、配列は要素ごとに(同じなら短い方が先)、
 * 文字列・オブジェクトは文字列(オブジェクトはJSON文字列)として比較する
 */
export function compareJsonValues(a: any, b: any): number {
  const typeA = jsonTypeOf(a);
  const typeB = jsonTypeOf(b);
  if (typeA !== typeB) {
    return TYPE_ORDER.indexOf(typeA) - TYPE_ORDER.indexOf(typeB);
  }
  if (typeA === "number" || typeA === "boolean") {
    return Number(a) - Number(b);
  }
  if (typeA === "array") {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const result = compareJsonValues(a[i], b[i]);
      if (result !== 0) return result;
    }
    return a.length - b.length;
  }
  const valueA = typeA === "string" ? a : JSON.stringify(a);
  const valueB = typeB === "string" ? b : JSON.stringify(b);
  if (valueA === valueB) return 0;
  return valueA < valueB ? -1 : 1;
}

export function toSortedObject(
  object: any,
  sortKey?: boolean,
  sortArray?: boolean,
): any {
  const isArray = Array.isArray(object);
  const isObject = !isArray && object && typeof object === "object";
  if (isArray) {
    // 配列であれば、中身を再帰的にソートする。
    // 配列のソートが有効の場合、配列自体もソートする
    const arrayItems = object.map((o) => toSortedObject(o, sortKey, sortArray));
    return sortArray ? arrayItems.toSorted(compareJsonValues) : arrayItems;
  }
  if (isObject) {
    const sorted: any = {};
    const keys = sortKey ? Object.keys(object).toSorted() : Object.keys(object);
    keys.forEach((key) => {
      sorted[key] = toSortedObject(object[key], sortKey, sortArray);
    });
    return sorted;
  }
  return object;
}

export function toSortedJson(
  json: string,
  sortKey: boolean,
  sortArray: boolean,
  spaceEnabled: boolean,
): string {
  const object = JSON.parse(json);
  const sorted = toSortedObject(object, sortKey, sortArray);
  if (spaceEnabled) {
    return JSON.stringify(sorted, undefined, 2);
  } else {
    return JSON.stringify(sorted);
  }
}
