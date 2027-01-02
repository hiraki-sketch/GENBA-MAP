export const MAX_ACCIDENT_PHOTOS = 5;
export const MAX_ACCIDENT_PHOTO_BYTES = 5 * 1024 * 1024;
export const ACCIDENT_PHOTO_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AccidentPhotoContentType =
  (typeof ACCIDENT_PHOTO_CONTENT_TYPES)[number];

export type AccidentPhotoInput = {
  name: string;
  type: string;
  size: number;
  bytes: Uint8Array;
};

export type AccidentPhotoValidationResult =
  | {
      ok: true;
      photos: Array<AccidentPhotoInput & { contentType: AccidentPhotoContentType }>;
    }
  | {
      ok: false;
      error: string;
    };

const CONTENT_TYPE_EXTENSION: Record<AccidentPhotoContentType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function isAccidentPhotoContentType(
  value: string
): value is AccidentPhotoContentType {
  return ACCIDENT_PHOTO_CONTENT_TYPES.includes(
    value as AccidentPhotoContentType
  );
}

export function detectAccidentPhotoContentType(
  bytes: Uint8Array
): AccidentPhotoContentType | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

export function accidentPhotoExtension(contentType: AccidentPhotoContentType) {
  return CONTENT_TYPE_EXTENSION[contentType];
}

export function validateAccidentPhotos(
  photos: AccidentPhotoInput[]
): AccidentPhotoValidationResult {
  if (photos.length === 0) {
    return { ok: true, photos: [] };
  }

  if (photos.length > MAX_ACCIDENT_PHOTOS) {
    return {
      ok: false,
      error: `写真は${MAX_ACCIDENT_PHOTOS}枚まで添付できます。`,
    };
  }

  const validated: Array<
    AccidentPhotoInput & { contentType: AccidentPhotoContentType }
  > = [];

  for (const photo of photos) {
    if (photo.size > MAX_ACCIDENT_PHOTO_BYTES) {
      return {
        ok: false,
        error: "写真は1枚あたり5MBまでです。",
      };
    }

    if (!isAccidentPhotoContentType(photo.type)) {
      return {
        ok: false,
        error: "写真は JPEG / PNG / WebP のみ添付できます。",
      };
    }

    const detected = detectAccidentPhotoContentType(photo.bytes);
    if (detected !== photo.type) {
      return {
        ok: false,
        error: "写真は JPEG / PNG / WebP のみ添付できます。",
      };
    }

    validated.push({ ...photo, contentType: detected });
  }

  return { ok: true, photos: validated };
}

export async function readAccidentPhotoFiles(formData: FormData) {
  const photos: AccidentPhotoInput[] = [];

  for (const value of formData.getAll("photos")) {
    if (!(value instanceof File) || value.size === 0) {
      continue;
    }

    photos.push({
      name: value.name,
      type: value.type,
      size: value.size,
      bytes: new Uint8Array(await value.arrayBuffer()),
    });
  }

  return photos;
}
