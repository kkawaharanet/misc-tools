import { describe, expect, test } from "vitest";
import { toSortedJson } from "./function";

const sort = (json: string, sortKey = true, sortArray = true) =>
  toSortedJson(json, sortKey, sortArray, false);

describe("toSortedJson", () => {
  test("キーと配列を再帰的にソートする", () => {
    expect(sort(`{"b":1,"a":{"d":[3,1,2],"c":null}}`)).toBe(
      `{"a":{"c":null,"d":[1,2,3]},"b":1}`,
    );
  });

  test("sortKey=falseのときキーの順序を維持する", () => {
    expect(sort(`{"b":1,"a":[2,1]}`, false, true)).toBe(`{"b":1,"a":[1,2]}`);
  });

  test("sortArray=falseのとき配列の順序を維持する", () => {
    expect(sort(`{"b":[2,1],"a":[{"y":1,"x":2}]}`, true, false)).toBe(
      `{"a":[{"x":2,"y":1}],"b":[2,1]}`,
    );
  });

  test.each([
    // 数値は数値として比較する
    ["[10,9,1,-5,2.5]", "[-5,1,2.5,9,10]"],
    [`["b","a","B"]`, `["B","a","b"]`],
    ["[true,false]", "[false,true]"],
    [`[{"a":2},{"a":1}]`, `[{"a":1},{"a":2}]`],
    [`[[2],[1,2],[1]]`, `[[1],[1,2],[2]]`],
    // 型が異なる場合は null → boolean → number → string → array → object
    [
      `["b",2,null,true,{"a":1},[1],"a",1]`,
      `[null,true,1,2,"a","b",[1],{"a":1}]`,
    ],
  ])("配列のソート: %s → %s", (input, expected) => {
    expect(sort(input)).toBe(expected);
  });

  test.each([
    ["1", "1"],
    [`"text"`, `"text"`],
    ["null", "null"],
    ["[]", "[]"],
    ["{}", "{}"],
  ])("プリミティブ・空の値: %s → %s", (input, expected) => {
    expect(sort(input)).toBe(expected);
  });

  test("spaceEnabled=trueのとき2スペースでインデントする", () => {
    expect(toSortedJson(`{"b":[1],"a":1}`, true, true, true)).toBe(
      '{\n  "a": 1,\n  "b": [\n    1\n  ]\n}',
    );
  });

  test("不正なJSONは例外を投げる", () => {
    expect(() => sort("{")).toThrow(SyntaxError);
  });
});
