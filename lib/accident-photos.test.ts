import { describe, expect, it } from "vitest";

import {
  MAX_ACCIDENT_PHOTO_BYTES,
  validateAccidentPhotos,
  type AccidentPhotoInput,
} from "@/lib/accident-photos";

const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 0x00]);
const pngBytes = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00,
]);
const webpBytes = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);

function photo(
  overrides: Partial<AccidentPhotoInput> &
    Pick<AccidentPhotoInput, "type" | "bytes">
): AccidentPhotoInput {
  return {
    name: "photo",
    size: overrides.bytes.byteLength,
    ...overrides,
  };
}

describe("validateAccidentPhotos", () => {
  it("写真なしは通す", () => {
    expect(validateAccidentPhotos([])).toEqual({ ok: true, photos: [] });
  });

  it("JPEG / PNG / WebP は通す", () => {
    const result = validateAccidentPhotos([
      photo({ type: "image/jpeg", bytes: jpegBytes }),
      photo({ type: "image/png", bytes: pngBytes }),
      photo({ type: "image/webp", bytes: webpBytes }),
    ]);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.photos.map((item) => item.contentType)).toEqual([
        "image/jpeg",
        "image/png",
        "image/webp",
      ]);
    }
  });

  it("6枚は拒否する", () => {
    const photos = Array.from({ length: 6 }, () =>
      photo({ type: "image/jpeg", bytes: jpegBytes })
    );

    expect(validateAccidentPhotos(photos)).toEqual({
      ok: false,
      error: "写真は5枚まで添付できます。",
    });
  });

  it("JPEG / PNG / WebP 以外は拒否する", () => {
    expect(
      validateAccidentPhotos([
        photo({
          type: "image/gif",
          bytes: new Uint8Array([0x47, 0x49, 0x46, 0x38]),
        }),
      ])
    ).toEqual({
      ok: false,
      error: "写真は JPEG / PNG / WebP のみ添付できます。",
    });
  });

  it("種類が JPEG でも中身が違えば拒否する", () => {
    expect(
      validateAccidentPhotos([
        photo({ type: "image/jpeg", bytes: pngBytes }),
      ])
    ).toEqual({
      ok: false,
      error: "写真は JPEG / PNG / WebP のみ添付できます。",
    });
  });

  it("5MB超は拒否する", () => {
    const bytes = new Uint8Array(MAX_ACCIDENT_PHOTO_BYTES + 1);
    bytes.set(jpegBytes);

    expect(
      validateAccidentPhotos([
        photo({
          type: "image/jpeg",
          bytes,
          size: bytes.byteLength,
        }),
      ])
    ).toEqual({
      ok: false,
      error: "写真は1枚あたり5MBまでです。",
    });
  });
});
