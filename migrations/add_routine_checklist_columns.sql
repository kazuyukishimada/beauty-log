-- チェックリスト機能のためのカラム追加
-- SupabaseダッシュボードのSQL Editorで実行してください

ALTER TABLE daily_logs
ADD COLUMN IF NOT EXISTS routine_checked_count INTEGER,
ADD COLUMN IF NOT EXISTS routine_type TEXT;
