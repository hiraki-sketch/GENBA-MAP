-- 担当ドライバー必須にする。
-- 既存の ON DELETE SET NULL だと、ドライバーだけ消えて事故の driver_id が空になる。
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM accidents WHERE driver_id IS NULL) THEN
    RAISE EXCEPTION
      'accidents.driver_id が NULL の行があります。NOT NULL にする前に担当ドライバーを設定してください。';
  END IF;
END $$;

CREATE INDEX accidents_driver_id_idx ON accidents (driver_id);

ALTER TABLE accidents
  DROP CONSTRAINT accidents_driver_id_fkey;

ALTER TABLE accidents
  ALTER COLUMN driver_id SET NOT NULL;

ALTER TABLE accidents
  ADD CONSTRAINT accidents_driver_id_fkey
  FOREIGN KEY (driver_id) REFERENCES drivers (id) ON DELETE RESTRICT;
