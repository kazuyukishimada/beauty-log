-- mst_check_items 初期マスタデータ

-- 朝のチェック項目
INSERT INTO mst_check_items (label, category, sort_order) VALUES
  ('洗顔',                  'morning',  1),
  ('化粧水',                'morning',  2),
  ('乳液',                  'morning',  3),
  ('日焼け止め',            'morning',  4),
  ('サプリメント服用',      'morning',  5),
  ('水分摂取（コップ1杯）', 'morning',  6),
  ('乳液・保湿',            'morning',  7),
  ('リップケア',            'morning',  8),
  ('ハンドケア',            'morning',  9),
  ('ボディクリーム',        'morning', 10)
ON CONFLICT DO NOTHING;

-- 夜のチェック項目
INSERT INTO mst_check_items (label, category, sort_order) VALUES
  ('クレンジング',              'night',  1),
  ('洗顔',                      'night',  2),
  ('化粧水',                    'night',  3),
  ('乳液',                      'night',  4),
  ('クリーム',                  'night',  5),
  ('クレンジング・ダブル洗顔',  'night',  6),
  ('マッサージ',                'night',  7),
  ('ネイルオイル',              'night',  8),
  ('乳液・保湿',                'night',  9),
  ('リップケア',                'night', 10),
  ('ハンドケア',                'night', 11),
  ('ボディクリーム',            'night', 12)
ON CONFLICT DO NOTHING;
