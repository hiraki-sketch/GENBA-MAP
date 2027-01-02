-- 事故写真の本体は R2 に置き、DB には参照だけを残す。
CREATE TABLE accident_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  accident_id UUID NOT NULL REFERENCES accidents (id) ON DELETE CASCADE,
  object_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
  CHECK (sort_order >= 0)
);

CREATE INDEX accident_photos_accident_id_idx
  ON accident_photos (accident_id, sort_order);
