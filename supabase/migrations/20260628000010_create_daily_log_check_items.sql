-- デイリーログ × チェック項目（中間テーブル）
-- daily_logs.morning_checked_items / evening_checked_items UUID[] を廃止して正規化

CREATE TABLE IF NOT EXISTS daily_log_check_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_log_id  UUID NOT NULL REFERENCES daily_logs(id)      ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES auth.users(id)       ON DELETE CASCADE,
  check_item_id UUID NOT NULL REFERENCES mst_check_items(id)  ON DELETE CASCADE,
  timing        TEXT NOT NULL CHECK (timing IN ('morning', 'evening')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(daily_log_id, check_item_id, timing)
);

CREATE INDEX IF NOT EXISTS idx_daily_log_check_items_daily_log_id ON daily_log_check_items(daily_log_id);
CREATE INDEX IF NOT EXISTS idx_daily_log_check_items_user_id      ON daily_log_check_items(user_id);

ALTER TABLE daily_log_check_items ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_log_check_items' AND policyname = 'ユーザーは自分のチェックログのみ参照可能') THEN
    CREATE POLICY "ユーザーは自分のチェックログのみ参照可能" ON daily_log_check_items
      FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_log_check_items' AND policyname = 'ユーザーは自分のチェックログのみ挿入可能') THEN
    CREATE POLICY "ユーザーは自分のチェックログのみ挿入可能" ON daily_log_check_items
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_log_check_items' AND policyname = 'ユーザーは自分のチェックログのみ削除可能') THEN
    CREATE POLICY "ユーザーは自分のチェックログのみ削除可能" ON daily_log_check_items
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;
