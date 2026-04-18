-- 肌と髪の状態を分離するためのカラム追加
-- SupabaseダッシュボードのSQL Editorで実行してください

ALTER TABLE daily_logs
ADD COLUMN IF NOT EXISTS face_condition_score INTEGER,
ADD COLUMN IF NOT EXISTS hair_condition_score INTEGER,
ADD COLUMN IF NOT EXISTS face_items TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS hair_items TEXT[] DEFAULT '{}';

-- 既存データの移行
-- 既存のcondition_scoreをface_condition_scoreにコピー
UPDATE daily_logs SET face_condition_score = condition_score WHERE face_condition_score IS NULL AND condition_score IS NOT NULL;

-- 既存のextra_itemsをface_itemsにコピー
UPDATE daily_logs SET face_items = extra_items WHERE (face_items IS NULL OR face_items = '{}') AND extra_items IS NOT NULL;
