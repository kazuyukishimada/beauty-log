-- user_check_itemsテーブル作成
-- SupabaseダッシュボードのSQL Editorで実行してください

CREATE TABLE IF NOT EXISTS user_check_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  master_item_id UUID NOT NULL REFERENCES mst_check_items(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('morning', 'night')),
  sort_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, master_item_id)
);

-- インデックス作成（パフォーマンス向上のため）
CREATE INDEX IF NOT EXISTS idx_user_check_items_user_id ON user_check_items(user_id);
CREATE INDEX IF NOT EXISTS idx_user_check_items_category ON user_check_items(category);
CREATE INDEX IF NOT EXISTS idx_user_check_items_user_category ON user_check_items(user_id, category);
CREATE INDEX IF NOT EXISTS idx_user_check_items_master_item_id ON user_check_items(master_item_id);
