-- mst_check_items
-- SupabaseダッシュボードのSQL Editorで実行してください

CREATE TABLE IF NOT EXISTS mst_check_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('morning', 'night')),
  sort_order INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス作成（パフォーマンス向上のため）
CREATE INDEX IF NOT EXISTS idx_mst_check_items_category ON mst_check_items(category);
CREATE INDEX IF NOT EXISTS idx_mst_check_items_sort_order ON mst_check_items(sort_order);
CREATE INDEX IF NOT EXISTS idx_mst_check_items_active ON mst_check_items(is_active);

-- updated_atを自動更新するトリガー
CREATE OR REPLACE FUNCTION update_mst_check_items_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_mst_check_items_updated_at
  BEFORE UPDATE ON mst_check_items
  FOR EACH ROW
  EXECUTE FUNCTION update_mst_check_items_updated_at();
