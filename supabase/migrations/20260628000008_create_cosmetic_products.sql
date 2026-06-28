-- コスメ・スキンケア製品管理

CREATE TABLE IF NOT EXISTS cosmetic_products (
  id               UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID    NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name             TEXT    NOT NULL,
  brand            TEXT,
  category         TEXT    NOT NULL,  -- 'skincare' | 'haircare' | 'makeup' | 'body' | 'other'
  ingredients      TEXT,
  purchase_date    DATE,
  opened_date      DATE,
  expiry_date      DATE,
  remaining_amount INTEGER CHECK (remaining_amount BETWEEN 0 AND 100),  -- 残量 (%)
  price            INTEGER CHECK (price >= 0),
  rating           INTEGER CHECK (rating BETWEEN 1 AND 5),
  memo             TEXT,
  is_active        BOOLEAN NOT NULL DEFAULT true,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- (user_id, is_active) 複合インデックス: activeOnly フィルタに対応
CREATE INDEX IF NOT EXISTS idx_cosmetic_products_user_active ON cosmetic_products(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_cosmetic_products_category    ON cosmetic_products(category);
-- 使用期限切れ通知などに備えた部分インデックス
CREATE INDEX IF NOT EXISTS idx_cosmetic_products_expiry_date ON cosmetic_products(expiry_date) WHERE expiry_date IS NOT NULL;

ALTER TABLE cosmetic_products ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cosmetic_products' AND policyname = 'ユーザーは自分の製品のみ参照可能') THEN
    CREATE POLICY "ユーザーは自分の製品のみ参照可能" ON cosmetic_products FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cosmetic_products' AND policyname = 'ユーザーは自分の製品のみ挿入可能') THEN
    CREATE POLICY "ユーザーは自分の製品のみ挿入可能" ON cosmetic_products FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cosmetic_products' AND policyname = 'ユーザーは自分の製品のみ更新可能') THEN
    CREATE POLICY "ユーザーは自分の製品のみ更新可能" ON cosmetic_products FOR UPDATE USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cosmetic_products' AND policyname = 'ユーザーは自分の製品のみ削除可能') THEN
    CREATE POLICY "ユーザーは自分の製品のみ削除可能" ON cosmetic_products FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

DROP TRIGGER IF EXISTS update_cosmetic_products_updated_at ON cosmetic_products;
CREATE TRIGGER update_cosmetic_products_updated_at
  BEFORE UPDATE ON cosmetic_products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
