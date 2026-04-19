-- salons テーブル作成（お気に入りサロン情報管理）

CREATE TABLE IF NOT EXISTS salons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  url TEXT,
  memo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_salons_user_id ON salons(user_id);

-- RLS ポリシー
ALTER TABLE salons ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'salons' AND policyname = 'ユーザーは自分のサロンのみ参照可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のサロンのみ参照可能" ON salons
      FOR SELECT USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'salons' AND policyname = 'ユーザーは自分のサロンのみ挿入可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のサロンのみ挿入可能" ON salons
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'salons' AND policyname = 'ユーザーは自分のサロンのみ更新可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のサロンのみ更新可能" ON salons
      FOR UPDATE USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'salons' AND policyname = 'ユーザーは自分のサロンのみ削除可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のサロンのみ削除可能" ON salons
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- updated_at の自動更新トリガー
DROP TRIGGER IF EXISTS update_salons_updated_at ON salons;
CREATE TRIGGER update_salons_updated_at
  BEFORE UPDATE ON salons
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
