-- デイリーログ × 製品（中間テーブル）
-- user_id を保持して RLS のサブクエリを排除

CREATE TABLE IF NOT EXISTS daily_log_products (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_log_id UUID NOT NULL REFERENCES daily_logs(id)       ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES auth.users(id)        ON DELETE CASCADE,
  product_id   UUID NOT NULL REFERENCES cosmetic_products(id) ON DELETE CASCADE,
  used_for     TEXT NOT NULL DEFAULT 'face' CHECK (used_for IN ('face', 'hair', 'body')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(daily_log_id, product_id, used_for)
);

CREATE INDEX IF NOT EXISTS idx_daily_log_products_daily_log_id ON daily_log_products(daily_log_id);
CREATE INDEX IF NOT EXISTS idx_daily_log_products_product_id   ON daily_log_products(product_id);
CREATE INDEX IF NOT EXISTS idx_daily_log_products_user_id      ON daily_log_products(user_id);

ALTER TABLE daily_log_products ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_log_products' AND policyname = 'ユーザーは自分のログ製品紐づけのみ参照可能') THEN
    CREATE POLICY "ユーザーは自分のログ製品紐づけのみ参照可能" ON daily_log_products
      FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_log_products' AND policyname = 'ユーザーは自分のログ製品紐づけのみ挿入可能') THEN
    CREATE POLICY "ユーザーは自分のログ製品紐づけのみ挿入可能" ON daily_log_products
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_log_products' AND policyname = 'ユーザーは自分のログ製品紐づけのみ削除可能') THEN
    CREATE POLICY "ユーザーは自分のログ製品紐づけのみ削除可能" ON daily_log_products
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;
