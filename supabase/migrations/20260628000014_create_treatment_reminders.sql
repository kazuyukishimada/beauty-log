-- 次回予約リマインダー

CREATE TABLE IF NOT EXISTS treatment_reminders (
  id               UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID    NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  salon_id         UUID    REFERENCES salons(id) ON DELETE SET NULL,
  title            TEXT    NOT NULL,
  category         TEXT    NOT NULL,
  reservation_date DATE    NOT NULL,
  memo             TEXT,
  is_done          BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 複合インデックス: ユーザー別・予約日昇順
CREATE INDEX IF NOT EXISTS idx_treatment_reminders_user_date ON treatment_reminders(user_id, reservation_date);
-- 部分インデックス: 未完了リマインダーの絞り込みに特化
CREATE INDEX IF NOT EXISTS idx_treatment_reminders_user_pending
  ON treatment_reminders(user_id, reservation_date)
  WHERE is_done = false;

ALTER TABLE treatment_reminders ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'treatment_reminders' AND policyname = 'ユーザーは自分のリマインダーのみ参照可能') THEN
    CREATE POLICY "ユーザーは自分のリマインダーのみ参照可能" ON treatment_reminders FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'treatment_reminders' AND policyname = 'ユーザーは自分のリマインダーのみ挿入可能') THEN
    CREATE POLICY "ユーザーは自分のリマインダーのみ挿入可能" ON treatment_reminders FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'treatment_reminders' AND policyname = 'ユーザーは自分のリマインダーのみ更新可能') THEN
    CREATE POLICY "ユーザーは自分のリマインダーのみ更新可能" ON treatment_reminders FOR UPDATE USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'treatment_reminders' AND policyname = 'ユーザーは自分のリマインダーのみ削除可能') THEN
    CREATE POLICY "ユーザーは自分のリマインダーのみ削除可能" ON treatment_reminders FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

DROP TRIGGER IF EXISTS update_treatment_reminders_updated_at ON treatment_reminders;
CREATE TRIGGER update_treatment_reminders_updated_at
  BEFORE UPDATE ON treatment_reminders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
