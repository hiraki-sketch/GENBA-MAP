import { describe, expect, it } from "vitest";

import {
  isValidMapBounds,
  isValidNearbyCoordinates,
  isValidNearbyRadius,
  normalizeAccidentStatus,
} from "@/lib/map-search-input";

describe("isValidMapBounds", () => {
  it("合法な bounds を通す", () => {
    expect(
      isValidMapBounds({
        west: 139.7,
        south: 35.6,
        east: 139.8,
        north: 35.7,
      })
    ).toBe(true);
  });

  it("非有限や逆転した bounds を拒否する", () => {
    expect(
      isValidMapBounds({
        west: Number.NaN,
        south: 35.6,
        east: 139.8,
        north: 35.7,
      })
    ).toBe(false);

    expect(
      isValidMapBounds({
        west: 139.8,
        south: 35.6,
        east: 139.7,
        north: 35.7,
      })
    ).toBe(false);

    expect(
      isValidMapBounds({
        west: 139.7,
        south: 35.7,
        east: 139.8,
        north: 35.6,
      })
    ).toBe(false);
  });
});

describe("isValidNearbyCoordinates", () => {
  it("範囲内の座標を通す", () => {
    expect(isValidNearbyCoordinates(35.68, 139.76)).toBe(true);
  });

  it("範囲外や非有限を拒否する", () => {
    expect(isValidNearbyCoordinates(91, 139.76)).toBe(false);
    expect(isValidNearbyCoordinates(35.68, 181)).toBe(false);
    expect(isValidNearbyCoordinates(Number.NaN, 139.76)).toBe(false);
  });
});

describe("isValidNearbyRadius", () => {
  it("許可された半径だけ通す", () => {
    expect(isValidNearbyRadius(500)).toBe(true);
    expect(isValidNearbyRadius(1000)).toBe(true);
    expect(isValidNearbyRadius(3000)).toBe(true);
    expect(isValidNearbyRadius(2000)).toBe(false);
  });
});

describe("normalizeAccidentStatus", () => {
  it("合法値だけ通し、すべてや不正は undefined", () => {
    expect(normalizeAccidentStatus("未対応")).toBe("未対応");
    expect(normalizeAccidentStatus("対応中")).toBe("対応中");
    expect(normalizeAccidentStatus("対応済")).toBe("対応済");
    expect(normalizeAccidentStatus("すべて")).toBeUndefined();
    expect(normalizeAccidentStatus("不正")).toBeUndefined();
    expect(normalizeAccidentStatus(undefined)).toBeUndefined();
  });
});
