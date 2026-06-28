-- デイリーログ × アレルゲン（中間テーブル）
-- daily_logs.allergy_checks UUID[] を廃止して正規化

CREATE TABLE IF NOT EXISTS daily_log_allergens (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_log_id UUID NOT NULL REFERENCES daily_logs(id)    ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES auth.users(id)     ON DELETE CASCADE,
  allergen_id  UUID NOT NULL REFERENCES mst_allergens(id)  ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(daily_log_id, allergen_id)
);

CREATE INDEX IF NOT EXISTS idx_daily_log_allergens_daily_log_id ON daily_log_allergens(daily_log_id);
CREATE INDEX IF NOT EXISTS idx_daily_log_allergens_user_id      ON daily_log_allergens(user_id);

ALTER TABLE daily_log_allergens ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_log_allergens' AND policyname = 'ユーザーは自分のアレルギーログのみ参照可能') THEN
    CREATE POLICY "ユーザーは自分のアレルギーログのみ参照可能" ON daily_log_allergens
      FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_log_allergens' AND policyname = 'ユーザーは自分のアレルギーログのみ挿入可能') THEN
    CREATE POLICY "ユーザーは自分のアレルギーログのみ挿入可能" ON daily_log_allergens
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_log_allergens' AND policyname = 'ユーザーは自分のアレルギーログのみ削除可能') THEN
    CREATE POLICY "ユーザーは自分のアレルギーログのみ削除可能" ON daily_log_allergens
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;
