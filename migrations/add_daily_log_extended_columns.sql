-- デイリーログ拡張カラムの追加
-- 肌状態詳細、水分摂取量、睡眠、食事、生理周期、天気情報
-- SupabaseダッシュボードのSQL Editorで実行してください

ALTER TABLE daily_logs
ADD COLUMN IF NOT EXISTS skin_conditions TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS skin_comment TEXT,
ADD COLUMN IF NOT EXISTS water_intake_ml INTEGER,
ADD COLUMN IF NOT EXISTS sleep_hours NUMERIC(3,1),
ADD COLUMN IF NOT EXISTS sleep_quality INTEGER,
ADD COLUMN IF NOT EXISTS diet_memo TEXT,
ADD COLUMN IF NOT EXISTS menstrual_day INTEGER,
ADD COLUMN IF NOT EXISTS weather TEXT,
ADD COLUMN IF NOT EXISTS temperature NUMERIC(4,1),
ADD COLUMN IF NOT EXISTS humidity INTEGER;
