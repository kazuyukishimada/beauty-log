-- 初期データ投入（全ユーザー共通、user_id = null）
-- SupabaseダッシュボードのSQL Editorで実行してください

-- 朝のチェック項目
INSERT INTO check_items (user_id, label, category, sort_order) VALUES
  (NULL, '洗顔', 'morning', 1),
  (NULL, '化粧水', 'morning', 2),
  (NULL, '乳液', 'morning', 3),
  (NULL, '日焼け止め', 'morning', 4)
ON CONFLICT DO NOTHING;

-- 夜のチェック項目
INSERT INTO check_items (user_id, label, category, sort_order) VALUES
  (NULL, 'クレンジング', 'night', 1),
  (NULL, '洗顔', 'night', 2),
  (NULL, '化粧水', 'night', 3),
  (NULL, '乳液', 'night', 4),
  (NULL, 'クリーム', 'night', 5)
ON CONFLICT DO NOTHING;
