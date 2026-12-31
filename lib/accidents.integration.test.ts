import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  deleteAccident,
  getAccidentByPublicId,
  listAccidentMapPoints,
  listAccidents,
  listNearbyAccidentMapPoints,
  updateAccident,
  updateAccidentStatus,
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

  describe("getAccidentByPublicId", () => {
    it("public_id で1件返す", async () => {
      const accident = await getAccidentByPublicId(seed.publicIds.IN_500);

      expect(accident?.public_id).toBe(seed.publicIds.IN_500);
      expect(accident?.driver_name).toBe(seed.driverName);
      expect(accident?.lat).toBeCloseTo(33.8408, 4);
    });

    it("地点なしの事故は lat/lng が null", async () => {
      const accident = await getAccidentByPublicId(seed.publicIds.NO_LOCATION);

      expect(accident?.public_id).toBe(seed.publicIds.NO_LOCATION);
      expect(accident?.lat).toBeNull();
      expect(accident?.lng).toBeNull();
    });

    it("存在しない public_id は null", async () => {
      await expect(getAccidentByPublicId("ACC-999")).resolves.toBeNull();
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

  describe("updateAccident", () => {
    it("発生場所と概要と地点を更新する", async () => {
      const updated = await updateAccident({
        publicId: seed.publicIds.NO_LOCATION,
        occurredOn: "2026-11-02",
        locationName: "松山市駅前",
        accidentType: "接触",
        summary: "更新後の概要",
        lat: 33.839,
        lng: 132.765,
        driverId: seed.driverId,
      });

      expect(updated?.public_id).toBe(seed.publicIds.NO_LOCATION);

      const accident = await getAccidentByPublicId(seed.publicIds.NO_LOCATION);
      expect(accident?.location_name).toBe("松山市駅前");
      expect(accident?.accident_type).toBe("接触");
      expect(accident?.summary).toBe("更新後の概要");
      expect(accident?.driver_id).toBe(seed.driverId);
      expect(accident?.lat).toBeCloseTo(33.839, 4);
      expect(accident?.lng).toBeCloseTo(132.765, 4);
    });

    it("存在しない public_id は null", async () => {
      await expect(
        updateAccident({
          publicId: "ACC-999",
          occurredOn: "2026-11-02",
          locationName: "なし",
          accidentType: "その他",
          driverId: seed.driverId,
        })
      ).resolves.toBeNull();
    });
  });

  describe("updateAccidentStatus", () => {
    it("ステータスを対応済にする", async () => {
      const updated = await updateAccidentStatus(
        seed.publicIds.IN_500,
        "対応済"
      );

      expect(updated?.public_id).toBe(seed.publicIds.IN_500);

      const accident = await getAccidentByPublicId(seed.publicIds.IN_500);
      expect(accident?.status).toBe("対応済");
    });
  });

  describe("deleteAccident", () => {
    it("事故を論理削除すると取得できない", async () => {
      const deleted = await deleteAccident(
        seed.publicIds.OUT_3000,
        seed.userId
      );

      expect(deleted?.public_id).toBe(seed.publicIds.OUT_3000);
      await expect(
        getAccidentByPublicId(seed.publicIds.OUT_3000)
      ).resolves.toBeNull();
    });

    it("論理削除しても行は残り deleted_at と deleted_by が入る", async () => {
      const rows = await query<{
        public_id: string;
        driver_id: string;
        deleted_at: Date | null;
        deleted_by: string | null;
      }>(
        `
          SELECT public_id, driver_id, deleted_at, deleted_by
          FROM accidents
          WHERE public_id = $1
        `,
        [seed.publicIds.OUT_3000]
      );

      expect(rows).toHaveLength(1);
      expect(rows[0]?.driver_id).toBe(seed.driverId);
      expect(rows[0]?.deleted_at).toBeInstanceOf(Date);
      expect(rows[0]?.deleted_by).toBe(seed.userId);
    });

    it("論理削除した事故は一覧と地図に出ない", async () => {
      const listed = await listAccidents();
      expect(listed.map((row) => row.public_id)).not.toContain(
        seed.publicIds.OUT_3000
      );

      const mapPoints = await listAccidentMapPoints();
      expect(mapPoints.map((point) => point.public_id)).not.toContain(
        seed.publicIds.OUT_3000
      );

      const nearby = await listNearbyAccidentMapPoints({
        lat: ORIGIN.lat,
        lng: ORIGIN.lng,
        radiusMeters: 3000,
      });
      expect(nearby.map((point) => point.public_id)).not.toContain(
        seed.publicIds.OUT_3000
      );
    });

    it("論理削除した事故は更新できない", async () => {
      await expect(
        updateAccident({
          publicId: seed.publicIds.OUT_3000,
          occurredOn: "2026-11-02",
          locationName: "更新できない",
          accidentType: "その他",
          driverId: seed.driverId,
        })
      ).resolves.toBeNull();

      await expect(
        updateAccidentStatus(seed.publicIds.OUT_3000, "対応中")
      ).resolves.toBeNull();
    });

    it("論理削除済みの事故は再度削除できない", async () => {
      await expect(
        deleteAccident(seed.publicIds.OUT_3000, seed.userId)
      ).resolves.toBeNull();
    });

    it("論理削除した事故が残るドライバーは物理削除できない", async () => {
      const drivers = await query<{ id: string }>(
        `
          INSERT INTO drivers (name)
          VALUES ('論理削除確認運転者')
          RETURNING id
        `
      );
      const driverId = drivers[0].id;

      const accidents = await query<{ public_id: string }>(
        `
          INSERT INTO accidents (
            occurred_on,
            location_name,
            accident_type,
            driver_id
          )
          VALUES ('2026-11-20', '論理削除確認', '追突', $1)
          RETURNING public_id
        `,
        [driverId]
      );

      await deleteAccident(accidents[0].public_id, seed.userId);

      await expect(
        query(`DELETE FROM drivers WHERE id = $1`, [driverId])
      ).rejects.toThrow();

      const remainingDrivers = await query<{ id: string }>(
        `SELECT id FROM drivers WHERE id = $1`,
        [driverId]
      );
      expect(remainingDrivers).toHaveLength(1);

      const remainingAccidents = await query<{ public_id: string }>(
        `SELECT public_id FROM accidents WHERE public_id = $1`,
        [accidents[0].public_id]
      );
      expect(remainingAccidents).toHaveLength(1);
    });
  });
});
