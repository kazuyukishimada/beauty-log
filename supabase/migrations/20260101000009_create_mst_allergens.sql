-- mst_allergens テーブル作成（アレルゲンマスタ）

CREATE TABLE IF NOT EXISTS mst_allergens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('specific_8', 'recommended_20', 'pollen')),
  sort_order INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_mst_allergens_category ON mst_allergens(category);
CREATE INDEX IF NOT EXISTS idx_mst_allergens_sort_order ON mst_allergens(sort_order);
CREATE INDEX IF NOT EXISTS idx_mst_allergens_active ON mst_allergens(is_active);

-- updated_at の自動更新トリガー
DROP TRIGGER IF EXISTS update_mst_allergens_updated_at ON mst_allergens;
CREATE TRIGGER update_mst_allergens_updated_at
  BEFORE UPDATE ON mst_allergens
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
