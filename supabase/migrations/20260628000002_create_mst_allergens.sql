-- アレルゲンマスタ

CREATE TABLE IF NOT EXISTS mst_allergens (
  id         UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT    NOT NULL,
  category   TEXT    NOT NULL CHECK (category IN ('specific_8', 'recommended_20', 'pollen')),
  sort_order INTEGER NOT NULL,
  is_active  BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mst_allergens_category ON mst_allergens(category);

ALTER TABLE mst_allergens ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'mst_allergens' AND policyname = '認証済みユーザーはアレルゲンマスタを参照可能') THEN
    CREATE POLICY "認証済みユーザーはアレルゲンマスタを参照可能" ON mst_allergens
      FOR SELECT TO authenticated USING (true);
  END IF;
END $$;

DROP TRIGGER IF EXISTS update_mst_allergens_updated_at ON mst_allergens;
CREATE TRIGGER update_mst_allergens_updated_at
  BEFORE UPDATE ON mst_allergens
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
