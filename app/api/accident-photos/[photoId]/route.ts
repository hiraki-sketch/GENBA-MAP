import { headers } from "next/headers";

import { getServableAccidentPhoto } from "@/lib/accident-photo-records";
import { getAuth } from "@/lib/auth";
import { getPhotosBucket } from "@/lib/photos-bucket";

const PHOTO_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ photoId: string }> }
) {
  const session = await getAuth().api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { photoId } = await params;

  if (!PHOTO_ID_PATTERN.test(photoId)) {
    return new Response("Not Found", { status: 404 });
  }

  const photo = await getServableAccidentPhoto(photoId);

  if (!photo) {
    return new Response("Not Found", { status: 404 });
  }

  const object = await getPhotosBucket().get(photo.object_key);

  if (!object?.body) {
    return new Response("Not Found", { status: 404 });
  }

  return new Response(object.body, {
    headers: {
      "Content-Type": photo.content_type,
      "Cache-Control": "private, max-age=60",
    },
  });
}
