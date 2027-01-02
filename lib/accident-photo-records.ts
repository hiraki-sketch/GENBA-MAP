import { query } from "@/lib/db";

export type AccidentPhotoRow = {
  id: string;
  accident_id: string;
  object_key: string;
  content_type: string;
  sort_order: number;
};

export type AccidentPhotoListItem = {
  id: string;
  content_type: string;
  sort_order: number;
};

export async function insertAccidentPhoto(input: {
  accidentId: string;
  objectKey: string;
  contentType: string;
  sortOrder: number;
}) {
  const rows = await query<AccidentPhotoRow>(
    `
      INSERT INTO accident_photos (
        accident_id,
        object_key,
        content_type,
        sort_order
      )
      VALUES ($1, $2, $3, $4)
      RETURNING id, accident_id, object_key, content_type, sort_order
    `,
    [input.accidentId, input.objectKey, input.contentType, input.sortOrder]
  );

  return rows[0];
}

export async function listAccidentPhotosByPublicId(publicId: string) {
  return query<AccidentPhotoListItem>(
    `
      SELECT
        p.id,
        p.content_type,
        p.sort_order
      FROM accident_photos p
      INNER JOIN accidents a ON a.id = p.accident_id
      WHERE a.public_id = $1
        AND a.deleted_at IS NULL
      ORDER BY p.sort_order ASC, p.created_at ASC
    `,
    [publicId]
  );
}

export async function getServableAccidentPhoto(photoId: string) {
  const rows = await query<AccidentPhotoRow>(
    `
      SELECT
        p.id,
        p.accident_id,
        p.object_key,
        p.content_type,
        p.sort_order
      FROM accident_photos p
      INNER JOIN accidents a ON a.id = p.accident_id
      WHERE p.id = $1
        AND a.deleted_at IS NULL
    `,
    [photoId]
  );

  return rows[0] ?? null;
}
