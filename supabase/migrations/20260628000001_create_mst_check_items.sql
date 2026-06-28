-- チェック項目マスタ

CREATE TABLE IF NOT EXISTS mst_check_items (
  id         UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  label      TEXT    NOT NULL,
  category   TEXT    NOT NULL CHECK (category IN ('morning', 'night')),
  sort_order INTEGER NOT NULL,
  is_active  BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mst_check_items_category ON mst_check_items(category);

ALTER TABLE mst_check_items ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'mst_check_items' AND policyname = '認証済みユーザーはチェック項目マスタを参照可能') THEN
    CREATE POLICY "認証済みユーザーはチェック項目マスタを参照可能" ON mst_check_items
      FOR SELECT TO authenticated USING (true);
  END IF;
END $$;

DROP TRIGGER IF EXISTS update_mst_check_items_updated_at ON mst_check_items;
CREATE TRIGGER update_mst_check_items_updated_at
  BEFORE UPDATE ON mst_check_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
