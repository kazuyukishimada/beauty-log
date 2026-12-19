/**
 * 次回予約リマインダーのお知らせメール（文面と対象日の計算）
 */

/** 日本時間で「明日」の日付（YYYY-MM-DD）を返す */
export function tomorrowInJst(now: Date = new Date()): string {
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  jst.setUTCDate(jst.getUTCDate() + 1)
  return jst.toISOString().slice(0, 10)
}

export interface ReminderForEmail {
  title: string
  category: string
  reservation_date: string
  salonName: string | null
}

export function buildReminderEmail(
  reminders: ReminderForEmail[],
  siteUrl: string | undefined
): { subject: string; text: string } {
  const [y, m, d] = reminders[0].reservation_date.split('-').map(Number)
  const dateLabel = `${m}月${d}日`
  const subject =
    reminders.length === 1
      ? `【beauty-log】明日（${dateLabel}）は「${reminders[0].title}」の予定です`
      : `【beauty-log】明日（${dateLabel}）の予定が${reminders.length}件あります`

  const lines = reminders.map((r) => {
    const salon = r.salonName ? `（${r.salonName}）` : ''
    return `・${r.title}${salon} ／ ${r.category}`
  })

  const text = [
    `明日 ${y}年${dateLabel} の予定のお知らせです。`,
    '',
    ...lines,
    '',
    siteUrl ? `予定の確認・完了チェックはこちら: ${siteUrl}/beauty-treatments` : '',
    '',
    'このメールは、beauty-log でリマインダーを登録したときに「前日にメールでお知らせする」を選んだ方にお送りしています。',
    'お知らせが不要な場合は、リマインダーを削除するか完了にしてください。',
  ]
    .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
    .join('\n')

  return { subject, text }
}
