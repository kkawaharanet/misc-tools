import { describe, expect, test } from "vitest";
import { japaneseCalendar, JapaneseCalendarItem } from "./japanese-calendar";

const toStrings = (year: number) =>
  japaneseCalendar
    .filter((item) => item.year === year)
    .map((item) => item.toJapaneseString());

describe("JapaneseCalendarItem.toJapaneseString", () => {
  test.each([
    [new JapaneseCalendarItem(2019, "令和", 1), "令和元年"],
    [new JapaneseCalendarItem(2020, "令和", 2), "令和2年"],
  ])("%o → %s", (item, expected) => {
    expect(item.toJapaneseString()).toBe(expected);
  });
});

describe("japaneseCalendar", () => {
  test.each([
    [1868, ["明治元年"]],
    [1900, ["明治33年"]],
    [1912, ["明治45年", "大正元年"]],
    [1926, ["大正15年", "昭和元年"]],
    [1945, ["昭和20年"]],
    [1989, ["昭和64年", "平成元年"]],
    [2019, ["平成31年", "令和元年"]],
    [2050, ["令和32年"]],
  ])("%d年 → %o", (year, expected) => {
    expect(toStrings(year)).toEqual(expected);
  });

  test("1868年から2050年まで欠けずに昇順で並ぶ", () => {
    const years = [...new Set(japaneseCalendar.map((item) => item.year))];
    expect(years).toEqual(
      Array.from({ length: 2050 - 1868 + 1 }, (_, i) => 1868 + i),
    );
    expect(japaneseCalendar.map((item) => item.year)).toEqual(
      japaneseCalendar.map((item) => item.year).toSorted((a, b) => a - b),
    );
  });

  test("範囲外の年は含まない", () => {
    expect(toStrings(1867)).toEqual([]);
    expect(toStrings(2051)).toEqual([]);
  });
});
