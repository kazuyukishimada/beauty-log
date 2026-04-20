-- daily_logs テーブルにアレルギーチェックカラムを追加
-- ユーザーが設定したアレルゲンのうち、摂取または影響があったと思われるもののallergen_idを配列で保存

ALTER TABLE daily_logs ADD COLUMN IF NOT EXISTS allergy_checks UUID[] DEFAULT '{}';
