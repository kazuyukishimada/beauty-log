/**
 * メール送信（Resend の REST API を利用）
 *
 * 必要な環境変数:
 *  - RESEND_API_KEY   : Resend の API キー
 *  - EMAIL_FROM       : 送信元（例: "beauty-log <noreply@example.com>"。Resend で認証済みのドメイン）
 * 未設定の場合は送信せず { skipped: true } を返す（ローカル開発・プレビュー環境向け）。
 */

export interface EmailMessage {
  to: string
  subject: string
  text: string
}

export type SendEmailResult = { ok: true } | { ok: false; skipped?: boolean; error: string }

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)
}

export async function sendEmail(message: EmailMessage): Promise<SendEmailResult> {
  if (!isEmailConfigured()) {
    return { ok: false, skipped: true, error: 'メール送信の設定がありません' }
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [message.to],
      subject: message.subject,
      text: message.text,
    }),
  })

  if (!res.ok) {
    return { ok: false, error: `メール送信に失敗しました（${res.status}）` }
  }
  return { ok: true }
}
