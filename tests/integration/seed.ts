import { pool, query } from "@/lib/db";

/** 松山付近の基準点 */
export const ORIGIN = {
  lat: 33.839,
  lng: 132.765,
} as const;

/**
 * 基準からのおおよその距離:
 * IN_500 ≈ 200m / OUT_500_IN_1000 ≈ 700m / OUT_3000 ≈ 5km
 */
export const SEED_POINTS = {
  IN_500: { lat: 33.8408, lng: 132.765, status: "未対応" as const },
  OUT_500_IN_1000: { lat: 33.8453, lng: 132.765, status: "対応中" as const },
  OUT_3000: { lat: 33.884, lng: 132.765, status: "対応済" as const },
} as const;

/** IN_500 と OUT_500_IN_1000 を含み、OUT_3000 を含まない枠 */
export const BOUNDS_NEAR_ORIGIN = {
  west: 132.76,
  south: 33.838,
  east: 132.77,
  north: 33.85,
} as const;

export type IntegrationSeed = {
  driverId: string;
  driverName: string;
  userId: string;
  publicIds: {
    IN_500: string;
    OUT_500_IN_1000: string;
    OUT_3000: string;
    NO_LOCATION: string;
    SECOND_DRIVER: string;
  };
};

export async function resetIntegrationTables() {
  await query(`
    TRUNCATE TABLE
      accidents,
      drivers,
      users,
      auth_sessions,
      auth_accounts,
      auth_verifications
    RESTART IDENTITY CASCADE
  `);
  await query(`ALTER SEQUENCE accident_public_id_seq RESTART WITH 1`);
}

export async function seedIntegrationData(): Promise<IntegrationSeed> {
  await resetIntegrationTables();

  const users = await query<{ id: string }>(
    `
      INSERT INTO users (display_name, email, role)
      VALUES ('結合テストユーザー', 'integration@example.com', '一般')
      RETURNING id
    `
  );
  const userId = users[0].id;

  const drivers = await query<{ id: string; name: string }>(
    `
      INSERT INTO drivers (name)
      VALUES ('結合テスト運転者')
      RETURNING id, name
    `
  );
  const driverId = drivers[0].id;
  const driverName = drivers[0].name;

  const secondDrivers = await query<{ id: string }>(
    `
      INSERT INTO drivers (name)
      VALUES ('結合テスト運転者2')
      RETURNING id
    `
  );
  const secondDriverId = secondDrivers[0].id;

  async function insertAccident(input: {
    occurredOn: string;
    locationName: string;
    accidentType: string;
    status: string;
    driverId: string;
    lat: number | null;
    lng: number | null;
  }) {
    const rows = await query<{ public_id: string }>(
      `
        INSERT INTO accidents (
          occurred_on,
          location_name,
          accident_type,
          summary,
          location,
          status,
          driver_id,
          created_by
        )
        VALUES (
          $1::date,
          $2,
          $3::accident_type,
          NULL,
          CASE
            WHEN $4::float8 IS NULL OR $5::float8 IS NULL THEN NULL
            ELSE ST_SetSRID(ST_MakePoint($5, $4), 4326)::geography
          END,
          $6::accident_status,
          $7,
          $8
        )
        RETURNING public_id
      `,
      [
        input.occurredOn,
        input.locationName,
        input.accidentType,
        input.lat,
        input.lng,
        input.status,
        input.driverId,
        userId,
      ]
    );
    return rows[0].public_id;
  }

  const publicIds = {
    IN_500: await insertAccident({
      occurredOn: "2026-12-03",
      locationName: "近傍500m内",
      accidentType: "追突",
      status: SEED_POINTS.IN_500.status,
      driverId,
      lat: SEED_POINTS.IN_500.lat,
      lng: SEED_POINTS.IN_500.lng,
    }),
    OUT_500_IN_1000: await insertAccident({
      occurredOn: "2026-12-02",
      locationName: "近傍500外1000内",
      accidentType: "接触",
      status: SEED_POINTS.OUT_500_IN_1000.status,
      driverId,
      lat: SEED_POINTS.OUT_500_IN_1000.lat,
      lng: SEED_POINTS.OUT_500_IN_1000.lng,
    }),
    OUT_3000: await insertAccident({
      occurredOn: "2026-12-01",
      locationName: "近傍3000外",
      accidentType: "単独",
      status: SEED_POINTS.OUT_3000.status,
      driverId,
      lat: SEED_POINTS.OUT_3000.lat,
      lng: SEED_POINTS.OUT_3000.lng,
    }),
    NO_LOCATION: await insertAccident({
      occurredOn: "2026-11-30",
      locationName: "位置なし",
      accidentType: "その他",
      status: "未対応",
      driverId,
      lat: null,
      lng: null,
    }),
    SECOND_DRIVER: await insertAccident({
      occurredOn: "2026-11-29",
      locationName: "別ドライバー",
      accidentType: "出会い頭",
      status: "未対応",
      driverId: secondDriverId,
      lat: SEED_POINTS.IN_500.lat,
      lng: SEED_POINTS.IN_500.lng,
    }),
  };

  return {
    driverId,
    driverName,
    userId,
    publicIds,
  };
}

export async function closePool() {
  await pool.end();
  const globalForDb = globalThis as typeof globalThis & {
    pgPool?: typeof pool;
  };
  delete globalForDb.pgPool;
}
