import { query } from "@/lib/db";
import type {
  AccidentMapBounds,
  AccidentStatus,
  AccidentType,
  NearbyRadius,
} from "@/lib/accident-constants";

export {
  NearbyRadii,
  accidentStatuses,
  accidentTypes,
  isAccidentStatus,
  type AccidentMapBounds,
  type AccidentStatus,
  type AccidentType,
  type NearbyRadius,
} from "@/lib/accident-constants";

export type AccidentRow = {
  id: string;
  public_id: string;
  occurred_on: string;
  location_name: string;
  accident_type: AccidentType;
  summary: string | null;
  lat: number | null;
  lng: number | null;
  status: AccidentStatus;
  driver_id: string;
  driver_name: string;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
};

export type AccidentMapPoint = {
  public_id: string;
  lat: number;
  lng: number;
  status: AccidentStatus;
};

export type NearbyAccidentSearch = {
  lat: number;
  lng: number;
  radiusMeters: NearbyRadius;
  status?: AccidentStatus;
}
const accidentSelect = `
  a.id,
  a.public_id,
  a.occurred_on::text AS occurred_on,
  a.location_name,
  a.accident_type,
  a.summary,
  ST_Y(a.location::geometry) AS lat,
  ST_X(a.location::geometry) AS lng,
  a.status,
  a.driver_id,
  d.name AS driver_name,
  a.created_by,
  a.created_at,
  a.updated_at
`;

export async function listAccidents() {
  return query<AccidentRow>(
    `
      SELECT ${accidentSelect}
      FROM accidents a
      INNER JOIN drivers d ON d.id = a.driver_id
      WHERE a.deleted_at IS NULL
      ORDER BY a.occurred_on DESC, a.public_id DESC
    `
  );
}

function toNullableNumber(value: number | string | null) {
  if (value === null) {
    return null;
  }

  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isNaN(numeric) ? null : numeric;
}

function normalizeAccidentRow(row: AccidentRow): AccidentRow {
  return {
    ...row,
    lat: toNullableNumber(row.lat),
    lng: toNullableNumber(row.lng),
  };
}

export async function getAccidentByPublicId(
  publicId: string
): Promise<AccidentRow | null> {
  const rows = await query<AccidentRow>(
    `
      SELECT ${accidentSelect}
      FROM accidents a
      INNER JOIN drivers d ON d.id = a.driver_id
      WHERE a.public_id = $1
        AND a.deleted_at IS NULL
    `,
    [publicId]
  );

  const row = rows[0];
  return row ? normalizeAccidentRow(row) : null;
}

export async function listAccidentMapPoints
(bounds?: AccidentMapBounds,
  status?: AccidentStatus
) {
  return query<AccidentMapPoint>(
    `
      SELECT
        public_id,
        ST_Y(location::geometry) AS lat,
        ST_X(location::geometry) AS lng,
        status
      FROM accidents
      WHERE location IS NOT NULL
        AND deleted_at IS NULL
        AND CASE
          WHEN $1::float8 IS NULL THEN TRUE
          ELSE ST_Intersects(
            location,
            ST_MakeEnvelope($1, $2, $3, $4, 4326)::geography
          )
        END
        AND CASE
          WHEN $5::text IS NULL THEN TRUE
          ELSE status ::text =$5::text
        END
    `,
    [
      bounds?.west ?? null,
      bounds?.south ?? null,
      bounds?.east ?? null,
      bounds?.north ?? null,
      status ?? null,
    ]
  );
}
export async function listNearbyAccidentMapPoints({

  lat,
  lng,
  radiusMeters,
  status,
}: NearbyAccidentSearch) {
  return query<AccidentMapPoint>(
    `
    SELECT
    public_id,
    ST_Y(location::geometry) AS lat,
    ST_X(location::geometry) AS lng,
    status
    FROM accidents
    WHERE location IS NOT NULL
    AND deleted_at IS NULL
    AND ST_DWithin(
      location,
      ST_SetSRID(ST_MakePoint($2,$1),4326)::geography,
      $3
    )
    AND (
      $4::text IS null
      OR status::text = $4::text
    )
    `,
    [
      lat,
      lng,
      radiusMeters,
      status ?? null,
    ]
  );
}

export type CreateAccidentInput = {
  occurredOn: string;
  locationName: string;
  accidentType: AccidentType;
  summary?: string | null;
  lat?: number | null;
  lng?: number | null;
  driverId: string;
  createdBy?: string | null;
};

export async function createAccident(input: CreateAccidentInput) {
  const rows = await query<AccidentRow>(
    `
      INSERT INTO accidents (
        occurred_on,
        location_name,
        accident_type,
        summary,
        location,
        driver_id,
        created_by
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        CASE
          WHEN $5::float8 IS NULL OR $6::float8 IS NULL THEN NULL
          ELSE ST_SetSRID(ST_MakePoint($6, $5), 4326)::geography
        END,
        $7,
        $8
      )
      RETURNING
        id,
        public_id,
        occurred_on::text AS occurred_on,
        location_name,
        accident_type,
        summary,
        ST_Y(location::geometry) AS lat,
        ST_X(location::geometry) AS lng,
        status,
        driver_id,
        (SELECT name FROM drivers WHERE drivers.id = accidents.driver_id) AS driver_name,
        created_by,
        created_at,
        updated_at
    `,
    [
      input.occurredOn,
      input.locationName,
      input.accidentType,
      input.summary ?? null,
      input.lat ?? null,
      input.lng ?? null,
      input.driverId,
      input.createdBy ?? null,
    ]
  );

  return rows[0];
}

export type UpdateAccidentInput = {
  publicId: string;
  occurredOn: string;
  locationName: string;
  accidentType: AccidentType;
  summary?: string | null;
  lat?: number | null;
  lng?: number | null;
  driverId: string;
};

export async function updateAccident(input: UpdateAccidentInput) {
  const rows = await query<{ public_id: string }>(
    `
      UPDATE accidents
      SET
        occurred_on = $2,
        location_name = $3,
        accident_type = $4,
        summary = $5,
        location = CASE
          WHEN $6::float8 IS NULL OR $7::float8 IS NULL THEN NULL
          ELSE ST_SetSRID(ST_MakePoint($7, $6), 4326)::geography
        END,
        driver_id = $8
      WHERE public_id = $1
        AND deleted_at IS NULL
      RETURNING public_id
    `,
    [
      input.publicId,
      input.occurredOn,
      input.locationName,
      input.accidentType,
      input.summary ?? null,
      input.lat ?? null,
      input.lng ?? null,
      input.driverId,
    ]
  );

  return rows[0] ?? null;
}

export async function updateAccidentStatus(
  publicId: string,
  status: AccidentStatus
) {
  const rows = await query<{ public_id: string }>(
    `
      UPDATE accidents
      SET status = $2
      WHERE public_id = $1
        AND deleted_at IS NULL
      RETURNING public_id
    `,
    [publicId, status]
  );

  return rows[0] ?? null;
}

export async function deleteAccident(
  publicId: string,
  deletedBy?: string | null
) {
  const rows = await query<{ public_id: string }>(
    `
      UPDATE accidents
      SET
        deleted_at = now(),
        deleted_by = $2
      WHERE public_id = $1
        AND deleted_at IS NULL
      RETURNING public_id
    `,
    [publicId, deletedBy ?? null]
  );

  return rows[0] ?? null;
}
