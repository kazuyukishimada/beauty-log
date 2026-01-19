-- routine_checklistテーブル作成
-- SupabaseダッシュボードのSQL Editorで実行してください

CREATE TABLE IF NOT EXISTS routine_checklist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_log_id UUID NOT NULL REFERENCES daily_logs(id) ON DELETE CASCADE,
  morning_checked_count INTEGER NOT NULL DEFAULT 0,
  evening_checked_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(daily_log_id)
);

-- インデックス作成（パフォーマンス向上のため）
CREATE INDEX IF NOT EXISTS idx_routine_checklist_daily_log_id ON routine_checklist(daily_log_id);

-- updated_atを自動更新するトリガー
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_routine_checklist_updated_at
  BEFORE UPDATE ON routine_checklist
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
