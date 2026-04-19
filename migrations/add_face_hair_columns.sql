-- 肌と髪の状態を分離するためのカラム追加
-- SupabaseダッシュボードのSQL Editorで実行してください

ALTER TABLE daily_logs
ADD COLUMN IF NOT EXISTS face_condition_score INTEGER,
ADD COLUMN IF NOT EXISTS hair_condition_score INTEGER,
ADD COLUMN IF NOT EXISTS face_items TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS hair_items TEXT[] DEFAULT '{}';

-- 既存データの移行（オプション）
-- 既存のcondition_scoreをface_condition_scoreにコピーする場合
-- UPDATE daily_logs SET face_condition_score = condition_score WHERE face_condition_score IS NULL;

-- 既存のextra_itemsをface_itemsにコピーする場合（スキンケアアイテムのみ）
-- UPDATE daily_logs SET face_items = extra_items WHERE face_items = '{}' AND extra_items IS NOT NULL;
