-- ユーザーごとのチェック項目選択（マスタから有効にする項目を選ぶ）

CREATE TABLE IF NOT EXISTS user_check_items (
  id             UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID    NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  master_item_id UUID    NOT NULL REFERENCES mst_check_items(id) ON DELETE CASCADE,
  category       TEXT    NOT NULL CHECK (category IN ('morning', 'night')),
  sort_order     INTEGER NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, master_item_id)
);

-- (user_id, category) 複合インデックス: カテゴリ別の取得クエリに対応
CREATE INDEX IF NOT EXISTS idx_user_check_items_user_category  ON user_check_items(user_id, category);
CREATE INDEX IF NOT EXISTS idx_user_check_items_master_item_id ON user_check_items(master_item_id);

ALTER TABLE user_check_items ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_check_items' AND policyname = 'ユーザーは自分のチェック項目を参照可能') THEN
    CREATE POLICY "ユーザーは自分のチェック項目を参照可能" ON user_check_items
      FOR SELECT TO authenticated USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_check_items' AND policyname = 'ユーザーは自分のチェック項目を追加可能') THEN
    CREATE POLICY "ユーザーは自分のチェック項目を追加可能" ON user_check_items
      FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_check_items' AND policyname = 'ユーザーは自分のチェック項目を削除可能') THEN
    CREATE POLICY "ユーザーは自分のチェック項目を削除可能" ON user_check_items
      FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END $$;
