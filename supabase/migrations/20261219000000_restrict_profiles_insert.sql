-- profiles の INSERT ポリシーを締める
-- 既存ポリシーは auth.uid() = id のみを検証しており、profiles 行が存在しない場合に
-- ユーザー自身が plan = 'premium' / role = 'admin' の行を作成できる余地があった。
-- 行の作成は handle_new_user トリガー（SECURITY DEFINER）が行うため、
-- クライアントからの INSERT は無料プラン・一般ロールに限定する。

DROP POLICY IF EXISTS "ユーザーは自分のプロフィールのみ挿入可能" ON profiles;

CREATE POLICY "ユーザーは自分のプロフィールのみ挿入可能" ON profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id AND plan = 'free' AND role = 'user');

-- INSERT でも plan / role の不正な値を防ぐ（service_role 以外）
CREATE OR REPLACE FUNCTION prevent_role_escalation_on_insert()
RETURNS TRIGGER AS $$
BEGIN
  IF auth.role() <> 'service_role' THEN
    NEW.plan := 'free';
    NEW.role := 'user';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS prevent_profiles_role_escalation_on_insert ON profiles;
CREATE TRIGGER prevent_profiles_role_escalation_on_insert
  BEFORE INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION prevent_role_escalation_on_insert();
