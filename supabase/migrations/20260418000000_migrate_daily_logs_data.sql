-- check_logsテーブルの非正規化: daily_logsに配列カラムとして統合
-- check_logsの個別レコードをdaily_logsのmorning_checked_items/evening_checked_items配列に移行

-- 1. daily_logsに朝・夜のチェック済みアイテムID配列カラムを追加
ALTER TABLE daily_logs
ADD COLUMN IF NOT EXISTS morning_checked_items UUID[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS evening_checked_items UUID[] DEFAULT '{}';

-- 2. 既存のcheck_logsデータをdaily_logsへ移行
-- 朝のチェック済みアイテムを集約
UPDATE daily_logs dl
SET morning_checked_items = sub.item_ids
FROM (
  SELECT cl.user_id, cl.log_date, ARRAY_AGG(uci.master_item_id ORDER BY uci.master_item_id) AS item_ids
  FROM check_logs cl
  JOIN user_check_items uci ON uci.id = cl.item_id
  JOIN mst_check_items mci ON mci.id = uci.master_item_id
  WHERE mci.category = 'morning'
  GROUP BY cl.user_id, cl.log_date
) sub
WHERE dl.user_id = sub.user_id AND dl.log_date = sub.log_date;

-- 夜のチェック済みアイテムを集約
UPDATE daily_logs dl
SET evening_checked_items = sub.item_ids
FROM (
  SELECT cl.user_id, cl.log_date, ARRAY_AGG(uci.master_item_id ORDER BY uci.master_item_id) AS item_ids
  FROM check_logs cl
  JOIN user_check_items uci ON uci.id = cl.item_id
  JOIN mst_check_items mci ON mci.id = uci.master_item_id
  WHERE mci.category = 'night'
  GROUP BY cl.user_id, cl.log_date
) sub
WHERE dl.user_id = sub.user_id AND dl.log_date = sub.log_date;

-- 3. check_logsにはあるがdaily_logsに該当レコードがない日のデータも移行
-- (チェックだけ付けてデイリーログを保存していないケース)
INSERT INTO daily_logs (user_id, log_date, morning_checked_items, evening_checked_items)
SELECT
  cl.user_id,
  cl.log_date,
  COALESCE(
    ARRAY_AGG(uci.master_item_id ORDER BY uci.master_item_id)
      FILTER (WHERE mci.category = 'morning'),
    '{}'
  ),
  COALESCE(
    ARRAY_AGG(uci.master_item_id ORDER BY uci.master_item_id)
      FILTER (WHERE mci.category = 'night'),
    '{}'
  )
FROM check_logs cl
JOIN user_check_items uci ON uci.id = cl.item_id
JOIN mst_check_items mci ON mci.id = uci.master_item_id
WHERE NOT EXISTS (
  SELECT 1 FROM daily_logs dl
  WHERE dl.user_id = cl.user_id AND dl.log_date = cl.log_date
)
GROUP BY cl.user_id, cl.log_date;
