-- beauty_expenses テーブル作成
CREATE TABLE IF NOT EXISTS beauty_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  expense_date DATE NOT NULL,
  category TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  memo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS ポリシー
ALTER TABLE beauty_expenses ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'beauty_expenses' AND policyname = 'ユーザーは自分のデータのみ参照可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のデータのみ参照可能" ON beauty_expenses
      FOR SELECT USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'beauty_expenses' AND policyname = 'ユーザーは自分のデータのみ挿入可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のデータのみ挿入可能" ON beauty_expenses
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'beauty_expenses' AND policyname = 'ユーザーは自分のデータのみ更新可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のデータのみ更新可能" ON beauty_expenses
      FOR UPDATE USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'beauty_expenses' AND policyname = 'ユーザーは自分のデータのみ削除可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のデータのみ削除可能" ON beauty_expenses
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- updated_at の自動更新トリガー
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_beauty_expenses_updated_at ON beauty_expenses;
CREATE TRIGGER update_beauty_expenses_updated_at
  BEFORE UPDATE ON beauty_expenses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
