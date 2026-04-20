-- mst_allergens テーブルに RLS ポリシーを追加（認証済みユーザーが参照可能にする）

ALTER TABLE mst_allergens ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'mst_allergens' AND policyname = '認証済みユーザーはアレルゲンマスタを参照可能'
  ) THEN
    CREATE POLICY "認証済みユーザーはアレルゲンマスタを参照可能" ON mst_allergens
      FOR SELECT
      TO authenticated
      USING (true);
  END IF;
END $$;
