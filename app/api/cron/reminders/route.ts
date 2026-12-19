import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendEmail, isEmailConfigured } from '@/lib/email'
import {
  buildReminderEmail,
  tomorrowInJst,
  type ReminderForEmail,
} from '@/lib/services/reminder-notification-service'

/**
 * 次回予約リマインダーの前日メール送信（Vercel Cron から 1 日 1 回呼ばれる）
 *
 * - 認証: Authorization: Bearer ${CRON_SECRET}（Vercel Cron が自動で付与する）
 * - 対象: 予約日が日本時間の明日・未完了・通知ON・未送信のリマインダー
 * - ユーザーごとに 1 通にまとめて送り、送信後に notified_at を記録する
 *
 * service_role を使うため、対象は DB 上の notify 条件だけで決め、
 * 送信先は auth.users に登録されたそのユーザー自身のメールアドレスに限る。
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  if (!isEmailConfigured()) {
    return NextResponse.json({ skipped: true, reason: 'email not configured' })
  }

  const admin = createAdminClient()
  const targetDate = tomorrowInJst()

  const { data: reminders, error } = await admin
    .from('treatment_reminders')
    .select('id, user_id, title, category, reservation_date, salon:salons(name)')
    .eq('reservation_date', targetDate)
    .eq('is_done', false)
    .eq('notify_by_email', true)
    .is('notified_at', null)

  if (error) {
    console.error('Reminder query error:', error)
    return NextResponse.json({ error: 'query failed' }, { status: 500 })
  }

  type Row = {
    id: string
    user_id: string
    title: string
    category: string
    reservation_date: string
    salon: { name: string } | null
  }

  const byUser = new Map<string, Row[]>()
  for (const r of (reminders ?? []) as unknown as Row[]) {
    const list = byUser.get(r.user_id) ?? []
    list.push(r)
    byUser.set(r.user_id, list)
  }

  let sent = 0
  let failed = 0
  for (const [userId, rows] of byUser) {
    const { data: userData } = await admin.auth.admin.getUserById(userId)
    const email = userData?.user?.email
    if (!email) {
      failed++
      continue
    }

    const items: ReminderForEmail[] = rows.map((r) => ({
      title: r.title,
      category: r.category,
      reservation_date: r.reservation_date,
      salonName: r.salon?.name ?? null,
    }))
    const { subject, text } = buildReminderEmail(items, process.env.NEXT_PUBLIC_SITE_URL)

    const result = await sendEmail({ to: email, subject, text })
    if (!result.ok) {
      failed++
      continue
    }

    await admin
      .from('treatment_reminders')
      .update({ notified_at: new Date().toISOString() })
      .in('id', rows.map((r) => r.id))
      .eq('user_id', userId)
    sent++
  }

  return NextResponse.json({ date: targetDate, users: byUser.size, sent, failed })
}
