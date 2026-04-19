-- beauty_treatments テーブル作成（施術記録）

CREATE TABLE IF NOT EXISTS beauty_treatments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  salon_id UUID REFERENCES salons(id) ON DELETE SET NULL,
  treatment_date DATE NOT NULL,
  category TEXT NOT NULL,
  menu TEXT NOT NULL,
  amount INTEGER CHECK (amount >= 0),
  satisfaction INTEGER CHECK (satisfaction BETWEEN 1 AND 5),
  memo TEXT,
  next_reservation_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_beauty_treatments_user_id ON beauty_treatments(user_id);
CREATE INDEX IF NOT EXISTS idx_beauty_treatments_salon_id ON beauty_treatments(salon_id);
CREATE INDEX IF NOT EXISTS idx_beauty_treatments_treatment_date ON beauty_treatments(treatment_date);

-- RLS ポリシー
ALTER TABLE beauty_treatments ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'beauty_treatments' AND policyname = 'ユーザーは自分の施術記録のみ参照可能'
  ) THEN
    CREATE POLICY "ユーザーは自分の施術記録のみ参照可能" ON beauty_treatments
      FOR SELECT USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'beauty_treatments' AND policyname = 'ユーザーは自分の施術記録のみ挿入可能'
  ) THEN
    CREATE POLICY "ユーザーは自分の施術記録のみ挿入可能" ON beauty_treatments
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'beauty_treatments' AND policyname = 'ユーザーは自分の施術記録のみ更新可能'
  ) THEN
    CREATE POLICY "ユーザーは自分の施術記録のみ更新可能" ON beauty_treatments
      FOR UPDATE USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'beauty_treatments' AND policyname = 'ユーザーは自分の施術記録のみ削除可能'
  ) THEN
    CREATE POLICY "ユーザーは自分の施術記録のみ削除可能" ON beauty_treatments
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- updated_at の自動更新トリガー
DROP TRIGGER IF EXISTS update_beauty_treatments_updated_at ON beauty_treatments;
CREATE TRIGGER update_beauty_treatments_updated_at
  BEFORE UPDATE ON beauty_treatments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
