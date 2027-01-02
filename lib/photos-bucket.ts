import { getCloudflareContext } from "@opennextjs/cloudflare";

export function getPhotosBucket() {
  const { env } = getCloudflareContext();
  const bucket = (env as CloudflareEnv).PHOTOS;

  if (!bucket) {
    throw new Error("PHOTOS バインディングが設定されていません。");
  }

  return bucket;
}
