-- mst_check_items テーブル作成（チェック項目マスタ）

CREATE TABLE IF NOT EXISTS mst_check_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('morning', 'night')),
  sort_order INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_mst_check_items_category ON mst_check_items(category);
CREATE INDEX IF NOT EXISTS idx_mst_check_items_sort_order ON mst_check_items(sort_order);
CREATE INDEX IF NOT EXISTS idx_mst_check_items_active ON mst_check_items(is_active);

-- updated_at の自動更新トリガー
DROP TRIGGER IF EXISTS update_mst_check_items_updated_at ON mst_check_items;
CREATE TRIGGER update_mst_check_items_updated_at
  BEFORE UPDATE ON mst_check_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
