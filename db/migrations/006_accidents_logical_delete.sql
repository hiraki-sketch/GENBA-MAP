-- 事故は物理削除せず、deleted_at で一覧から外す。
ALTER TABLE accidents
  ADD COLUMN deleted_at TIMESTAMPTZ,
  ADD COLUMN deleted_by UUID REFERENCES users (id) ON DELETE SET NULL;

CREATE INDEX accidents_active_occurred_on_idx
  ON accidents (occurred_on DESC)
  WHERE deleted_at IS NULL;
