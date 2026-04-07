-- treatment_reminders テーブル作成（次回予約リマインダー）
CREATE TABLE IF NOT EXISTS treatment_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  salon_id UUID REFERENCES salons(id) ON DELETE SET NULL,
  title TEXT NOT NULL,                 -- リマインダータイトル
  category TEXT NOT NULL,              -- エステ, 美容皮膚科, ネイル, まつげサロン, その他
  reservation_date DATE NOT NULL,      -- 予約日
  memo TEXT,
  is_done BOOLEAN NOT NULL DEFAULT FALSE,  -- 完了フラグ
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS ポリシー
ALTER TABLE treatment_reminders ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'treatment_reminders' AND policyname = 'ユーザーは自分のリマインダーのみ参照可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のリマインダーのみ参照可能" ON treatment_reminders
      FOR SELECT USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'treatment_reminders' AND policyname = 'ユーザーは自分のリマインダーのみ挿入可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のリマインダーのみ挿入可能" ON treatment_reminders
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'treatment_reminders' AND policyname = 'ユーザーは自分のリマインダーのみ更新可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のリマインダーのみ更新可能" ON treatment_reminders
      FOR UPDATE USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'treatment_reminders' AND policyname = 'ユーザーは自分のリマインダーのみ削除可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のリマインダーのみ削除可能" ON treatment_reminders
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- updated_at の自動更新トリガー
DROP TRIGGER IF EXISTS update_treatment_reminders_updated_at ON treatment_reminders;
CREATE TRIGGER update_treatment_reminders_updated_at
  BEFORE UPDATE ON treatment_reminders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
