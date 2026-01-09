-- daily_logsテーブルからroutine_checked_countとroutine_typeカラムを削除
-- SupabaseダッシュボードのSQL Editorで実行してください

ALTER TABLE daily_logs
DROP COLUMN IF EXISTS routine_checked_count,
DROP COLUMN IF EXISTS routine_type;
