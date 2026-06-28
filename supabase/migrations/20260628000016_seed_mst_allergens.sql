-- mst_allergens 初期マスタデータ

-- 特定原材料8品目
INSERT INTO mst_allergens (name, category, sort_order) VALUES
  ('えび',                 'specific_8',    1),
  ('かに',                 'specific_8',    2),
  ('くるみ',               'specific_8',    3),
  ('小麦',                 'specific_8',    4),
  ('そば',                 'specific_8',    5),
  ('卵',                   'specific_8',    6),
  ('乳',                   'specific_8',    7),
  ('落花生（ピーナッツ）', 'specific_8',    8)
ON CONFLICT DO NOTHING;

-- 特定原材料に準ずるもの推奨20品目
INSERT INTO mst_allergens (name, category, sort_order) VALUES
  ('アーモンド',           'recommended_20',  9),
  ('あわび',               'recommended_20', 10),
  ('いか',                 'recommended_20', 11),
  ('いくら',               'recommended_20', 12),
  ('オレンジ',             'recommended_20', 13),
  ('カシューナッツ',       'recommended_20', 14),
  ('キウイフルーツ',       'recommended_20', 15),
  ('牛肉',                 'recommended_20', 16),
  ('ごま',                 'recommended_20', 17),
  ('さけ',                 'recommended_20', 18),
  ('さば',                 'recommended_20', 19),
  ('大豆',                 'recommended_20', 20),
  ('鶏肉',                 'recommended_20', 21),
  ('バナナ',               'recommended_20', 22),
  ('豚肉',                 'recommended_20', 23),
  ('まつたけ',             'recommended_20', 24),
  ('もも',                 'recommended_20', 25),
  ('やまいも',             'recommended_20', 26),
  ('りんご',               'recommended_20', 27),
  ('ゼラチン',             'recommended_20', 28)
ON CONFLICT DO NOTHING;

-- 花粉
INSERT INTO mst_allergens (name, category, sort_order) VALUES
  ('スギ花粉',             'pollen', 29),
  ('ヒノキ花粉',           'pollen', 30),
  ('ブタクサ花粉',         'pollen', 31),
  ('イネ科花粉',           'pollen', 32),
  ('シラカバ花粉',         'pollen', 33)
ON CONFLICT DO NOTHING;
