-- 初期マスタデータ投入
-- SupabaseダッシュボードのSQL Editorで実行してください

-- 朝のチェック項目
INSERT INTO mst_check_items (label, category, sort_order) VALUES
  ('洗顔', 'morning', 1),
  ('化粧水', 'morning', 2),
  ('乳液', 'morning', 3),
  ('日焼け止め', 'morning', 4)
ON CONFLICT DO NOTHING;

-- 夜のチェック項目
INSERT INTO mst_check_items (label, category, sort_order) VALUES
  ('クレンジング', 'night', 1),
  ('洗顔', 'night', 2),
  ('化粧水', 'night', 3),
  ('乳液', 'night', 4),
  ('クリーム', 'night', 5)
ON CONFLICT DO NOTHING;
