import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  listAccidentMapPoints,
  listAccidents,
  listNearbyAccidentMapPoints,
} from "@/lib/accidents";
import { query } from "@/lib/db";
import {
  BOUNDS_NEAR_ORIGIN,
  ORIGIN,
  closePool,
  seedIntegrationData,
  type IntegrationSeed,
} from "@/tests/integration/seed";

describe("accidents integration", () => {
  let seed: IntegrationSeed;

  beforeAll(async () => {
    seed = await seedIntegrationData();
  }, 30_000);

  afterAll(async () => {
    await closePool();
  });

  describe("listAccidents", () => {
    it("発生日の降順、同日なら public_id の降順で返す", async () => {
      const rows = await listAccidents();
      const publicIds = rows.map((row) => row.public_id);

      expect(publicIds).toEqual([
        seed.publicIds.IN_500,
        seed.publicIds.OUT_500_IN_1000,
        seed.publicIds.OUT_3000,
        seed.publicIds.NO_LOCATION,
        seed.publicIds.SECOND_DRIVER,
      ]);
    });

    it("ドライバー紐づき事故は driver_name を返す", async () => {
      const rows = await listAccidents();
      const withDriver = rows.find(
        (row) => row.public_id === seed.publicIds.IN_500
      );

      expect(withDriver?.driver_id).toBe(seed.driverId);
      expect(withDriver?.driver_name).toBe(seed.driverName);
    });

    it("担当ドライバーなしでは事故を登録できない", async () => {
      await expect(
        query(
          `
            INSERT INTO accidents (
              occurred_on,
              location_name,
              accident_type,
              driver_id
            )
            VALUES ('2026-11-28', '担当なし', '追突', NULL)
          `
        )
      ).rejects.toThrow();
    });

    it("事故が残っているドライバーは削除できない", async () => {
      await expect(
        query(`DELETE FROM drivers WHERE id = $1`, [seed.driverId])
      ).rejects.toThrow();

      const remaining = await query<{ id: string }>(
        `SELECT id FROM drivers WHERE id = $1`,
        [seed.driverId]
      );
      expect(remaining).toHaveLength(1);
    });

    it("事故がないドライバーは削除できる", async () => {
      const created = await query<{ id: string }>(
        `
          INSERT INTO drivers (name)
          VALUES ('削除用運転者')
          RETURNING id
        `
      );

      await query(`DELETE FROM drivers WHERE id = $1`, [created[0].id]);

      const remaining = await query<{ id: string }>(
        `SELECT id FROM drivers WHERE id = $1`,
        [created[0].id]
      );
      expect(remaining).toHaveLength(0);
    });
  });

  describe("listAccidentMapPoints", () => {
    it("location がある点だけ返す", async () => {
      const points = await listAccidentMapPoints();
      const publicIds = points.map((point) => point.public_id);

      expect(publicIds).toContain(seed.publicIds.IN_500);
      expect(publicIds).toContain(seed.publicIds.OUT_500_IN_1000);
      expect(publicIds).toContain(seed.publicIds.OUT_3000);
      expect(publicIds).toContain(seed.publicIds.SECOND_DRIVER);
      expect(publicIds).not.toContain(seed.publicIds.NO_LOCATION);
    });

    it("bounds 内の点だけ返す", async () => {
      const points = await listAccidentMapPoints({ ...BOUNDS_NEAR_ORIGIN });
      const publicIds = points.map((point) => point.public_id);

      expect(publicIds).toContain(seed.publicIds.IN_500);
      expect(publicIds).toContain(seed.publicIds.OUT_500_IN_1000);
      expect(publicIds).toContain(seed.publicIds.SECOND_DRIVER);
      expect(publicIds).not.toContain(seed.publicIds.OUT_3000);
      expect(publicIds).not.toContain(seed.publicIds.NO_LOCATION);
    });

    it("status で絞り込む", async () => {
      const points = await listAccidentMapPoints(undefined, "未対応");
      const publicIds = points.map((point) => point.public_id);

      expect(publicIds).toContain(seed.publicIds.IN_500);
      expect(publicIds).toContain(seed.publicIds.SECOND_DRIVER);
      expect(publicIds).not.toContain(seed.publicIds.OUT_500_IN_1000);
      expect(publicIds).not.toContain(seed.publicIds.OUT_3000);
    });

    it("bounds と status の両方で絞り込む", async () => {
      const points = await listAccidentMapPoints(
        { ...BOUNDS_NEAR_ORIGIN },
        "未対応"
      );
      const publicIds = points.map((point) => point.public_id);

      expect(publicIds).toContain(seed.publicIds.IN_500);
      expect(publicIds).toContain(seed.publicIds.SECOND_DRIVER);
      expect(publicIds).not.toContain(seed.publicIds.OUT_500_IN_1000);
      expect(publicIds).not.toContain(seed.publicIds.OUT_3000);
    });
  });

  describe("listNearbyAccidentMapPoints", () => {
    it("半径 500m 内だけ返す", async () => {
      const points = await listNearbyAccidentMapPoints({
        lat: ORIGIN.lat,
        lng: ORIGIN.lng,
        radiusMeters: 500,
      });
      const publicIds = points.map((point) => point.public_id);

      expect(publicIds).toContain(seed.publicIds.IN_500);
      expect(publicIds).toContain(seed.publicIds.SECOND_DRIVER);
      expect(publicIds).not.toContain(seed.publicIds.OUT_500_IN_1000);
      expect(publicIds).not.toContain(seed.publicIds.OUT_3000);
      expect(publicIds).not.toContain(seed.publicIds.NO_LOCATION);
    });

    it("半径 1000m では 500外1000内も含む", async () => {
      const points = await listNearbyAccidentMapPoints({
        lat: ORIGIN.lat,
        lng: ORIGIN.lng,
        radiusMeters: 1000,
      });
      const publicIds = points.map((point) => point.public_id);

      expect(publicIds).toContain(seed.publicIds.IN_500);
      expect(publicIds).toContain(seed.publicIds.OUT_500_IN_1000);
      expect(publicIds).not.toContain(seed.publicIds.OUT_3000);
    });

    it("半径 3000m でも OUT_3000 は含まない", async () => {
      const points = await listNearbyAccidentMapPoints({
        lat: ORIGIN.lat,
        lng: ORIGIN.lng,
        radiusMeters: 3000,
      });
      const publicIds = points.map((point) => point.public_id);

      expect(publicIds).toContain(seed.publicIds.IN_500);
      expect(publicIds).toContain(seed.publicIds.OUT_500_IN_1000);
      expect(publicIds).not.toContain(seed.publicIds.OUT_3000);
    });

    it("半径と status で絞り込む", async () => {
      const points = await listNearbyAccidentMapPoints({
        lat: ORIGIN.lat,
        lng: ORIGIN.lng,
        radiusMeters: 500,
        status: "未対応",
      });
      const publicIds = points.map((point) => point.public_id);

      expect(publicIds).toContain(seed.publicIds.IN_500);
      expect(publicIds).toContain(seed.publicIds.SECOND_DRIVER);
      expect(publicIds).not.toContain(seed.publicIds.OUT_500_IN_1000);
    });
  });
});
