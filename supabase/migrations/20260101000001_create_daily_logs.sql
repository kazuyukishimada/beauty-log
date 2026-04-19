-- daily_logs テーブル作成（デイリー美容ログ）

CREATE TABLE IF NOT EXISTS daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  face_condition_score INTEGER,
  hair_condition_score INTEGER,
  memo TEXT,
  face_items TEXT[] DEFAULT '{}',
  hair_items TEXT[] DEFAULT '{}',
  skin_conditions TEXT[] DEFAULT '{}',
  skin_comment TEXT,
  water_intake_ml INTEGER,
  sleep_hours NUMERIC(3,1),
  sleep_quality INTEGER,
  diet_memo TEXT,
  menstrual_day INTEGER,
  weather TEXT,
  temperature NUMERIC(4,1),
  humidity INTEGER,
  morning_checked_items UUID[] DEFAULT '{}',
  evening_checked_items UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, log_date)
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_daily_logs_user_id ON daily_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_logs_log_date ON daily_logs(log_date);
CREATE INDEX IF NOT EXISTS idx_daily_logs_user_date ON daily_logs(user_id, log_date);

-- RLS ポリシー
ALTER TABLE daily_logs ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'daily_logs' AND policyname = 'ユーザーは自分のログのみ参照可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のログのみ参照可能" ON daily_logs
      FOR SELECT USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'daily_logs' AND policyname = 'ユーザーは自分のログのみ挿入可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のログのみ挿入可能" ON daily_logs
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'daily_logs' AND policyname = 'ユーザーは自分のログのみ更新可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のログのみ更新可能" ON daily_logs
      FOR UPDATE USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'daily_logs' AND policyname = 'ユーザーは自分のログのみ削除可能'
  ) THEN
    CREATE POLICY "ユーザーは自分のログのみ削除可能" ON daily_logs
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- updated_at の自動更新トリガー
DROP TRIGGER IF EXISTS update_daily_logs_updated_at ON daily_logs;
CREATE TRIGGER update_daily_logs_updated_at
  BEFORE UPDATE ON daily_logs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
