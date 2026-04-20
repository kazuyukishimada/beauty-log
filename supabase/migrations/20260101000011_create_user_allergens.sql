-- user_allergens テーブル作成（ユーザーごとのアレルゲン設定）

CREATE TABLE IF NOT EXISTS user_allergens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  allergen_id UUID NOT NULL REFERENCES mst_allergens(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, allergen_id)
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_user_allergens_user_id ON user_allergens(user_id);
CREATE INDEX IF NOT EXISTS idx_user_allergens_allergen_id ON user_allergens(allergen_id);

-- RLS ポリシー
ALTER TABLE user_allergens ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_allergens' AND policyname = 'ユーザーは自分のアレルゲン設定のみ参照可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のアレルゲン設定のみ参照可能" ON user_allergens
      FOR SELECT USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_allergens' AND policyname = 'ユーザーは自分のアレルゲン設定のみ挿入可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のアレルゲン設定のみ挿入可能" ON user_allergens
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_allergens' AND policyname = 'ユーザーは自分のアレルゲン設定のみ削除可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のアレルゲン設定のみ削除可能" ON user_allergens
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;
