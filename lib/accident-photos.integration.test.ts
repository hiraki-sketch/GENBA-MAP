import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  getServableAccidentPhoto,
  insertAccidentPhoto,
  listAccidentPhotosByPublicId,
} from "@/lib/accident-photo-records";
import { deleteAccident } from "@/lib/accidents";
import { query } from "@/lib/db";
import {
  closePool,
  seedIntegrationData,
  type IntegrationSeed,
} from "@/tests/integration/seed";

describe("accident photos integration", () => {
  let seed: IntegrationSeed;
  let accidentId: string;

  beforeAll(async () => {
    seed = await seedIntegrationData();
    const rows = await query<{ id: string }>(
      `SELECT id FROM accidents WHERE public_id = $1`,
      [seed.publicIds.IN_500]
    );
    accidentId = rows[0].id;
  }, 30_000);

  afterAll(async () => {
    await closePool();
  });

  it("登録した事故に紐づく写真メタデータを並び順で返す", async () => {
    const first = await insertAccidentPhoto({
      accidentId,
      objectKey: "accidents/test/first.jpg",
      contentType: "image/jpeg",
      sortOrder: 1,
    });
    const second = await insertAccidentPhoto({
      accidentId,
      objectKey: "accidents/test/second.png",
      contentType: "image/png",
      sortOrder: 0,
    });

    const photos = await listAccidentPhotosByPublicId(seed.publicIds.IN_500);

    expect(photos.map((photo) => photo.id)).toEqual([second.id, first.id]);
    await expect(getServableAccidentPhoto(first.id)).resolves.toMatchObject({
      object_key: "accidents/test/first.jpg",
      content_type: "image/jpeg",
    });
  });

  it("論理削除した事故の写真は一覧にも配信対象にも出ない", async () => {
    const photosBeforeDelete = await listAccidentPhotosByPublicId(
      seed.publicIds.IN_500
    );
    expect(photosBeforeDelete.length).toBeGreaterThan(0);

    await deleteAccident(seed.publicIds.IN_500, seed.userId);

    await expect(
      listAccidentPhotosByPublicId(seed.publicIds.IN_500)
    ).resolves.toEqual([]);
    await expect(
      getServableAccidentPhoto(photosBeforeDelete[0].id)
    ).resolves.toBeNull();
  });
});
