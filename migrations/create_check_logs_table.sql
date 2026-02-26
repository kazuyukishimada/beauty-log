-- check_logsテーブル作成
-- SupabaseダッシュボードのSQL Editorで実行してください

CREATE TABLE IF NOT EXISTS check_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  master_item_id UUID NOT NULL REFERENCES mst_check_items(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, master_item_id, log_date)
);

-- インデックス作成（パフォーマンス向上のため）
CREATE INDEX IF NOT EXISTS idx_check_logs_user_id ON check_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_check_logs_log_date ON check_logs(log_date);
CREATE INDEX IF NOT EXISTS idx_check_logs_master_item_id ON check_logs(master_item_id);
CREATE INDEX IF NOT EXISTS idx_check_logs_user_date ON check_logs(user_id, log_date);
