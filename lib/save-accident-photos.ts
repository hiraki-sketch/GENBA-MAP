import {
  accidentPhotoExtension,
  type AccidentPhotoContentType,
  type AccidentPhotoInput,
} from "@/lib/accident-photos";
import { insertAccidentPhoto } from "@/lib/accident-photo-records";
import { getPhotosBucket } from "@/lib/photos-bucket";

type ValidatedPhoto = AccidentPhotoInput & {
  contentType: AccidentPhotoContentType;
};

export async function saveAccidentPhotos(
  accidentId: string,
  photos: ValidatedPhoto[]
) {
  if (photos.length === 0) {
    return;
  }

  const bucket = getPhotosBucket();
  const uploadedKeys: string[] = [];

  try {
    for (const [index, photo] of photos.entries()) {
      const objectKey = `accidents/${accidentId}/${crypto.randomUUID()}.${accidentPhotoExtension(photo.contentType)}`;

      await bucket.put(objectKey, photo.bytes, {
        httpMetadata: { contentType: photo.contentType },
      });
      uploadedKeys.push(objectKey);

      await insertAccidentPhoto({
        accidentId,
        objectKey,
        contentType: photo.contentType,
        sortOrder: index,
      });
    }
  } catch (error) {
    if (uploadedKeys.length > 0) {
      await bucket.delete(uploadedKeys);
    }
    throw error;
  }
}
