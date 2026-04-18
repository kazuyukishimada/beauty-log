-- daily_logsテーブルの既存データを新カラムへ移行
-- condition_score → face_condition_score
-- extra_items → face_items

-- 既存のcondition_scoreをface_condition_scoreにコピー
UPDATE daily_logs
SET face_condition_score = condition_score
WHERE face_condition_score IS NULL
  AND condition_score IS NOT NULL;

-- 既存のextra_itemsをface_itemsにコピー
UPDATE daily_logs
SET face_items = extra_items
WHERE (face_items IS NULL OR face_items = '{}')
  AND extra_items IS NOT NULL;
