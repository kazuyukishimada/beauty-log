-- 次回予約リマインダーのメール通知
-- notify_by_email: ユーザーがリマインダーごとに通知を受け取るか
-- notified_at    : 通知メールを送った日時（二重送信防止）

ALTER TABLE treatment_reminders
  ADD COLUMN IF NOT EXISTS notify_by_email BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS notified_at     TIMESTAMPTZ;

-- 通知対象（未完了・通知ON・未送信）を予約日で引くための部分インデックス
CREATE INDEX IF NOT EXISTS idx_treatment_reminders_notify_pending
  ON treatment_reminders(reservation_date)
  WHERE is_done = false AND notify_by_email = true AND notified_at IS NULL;
