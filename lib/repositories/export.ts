import { createClient } from '@/lib/supabase/server'
import type { ExportType } from '@/types/export'
import type { CsvValue } from '@/lib/services/export-service'

export interface ExportTable {
  headers: string[]
  rows: CsvValue[][]
}

/** デイリーログ（使用コスメ名を含む） */
async function exportDailyLogs(userId: string): Promise<ExportTable> {
  const supabase = await createClient()
  const [logsRes, usagesRes] = await Promise.all([
    supabase
      .from('daily_logs')
      .select(
        'id, log_date, face_condition_score, hair_condition_score, face_items, hair_items, skin_conditions, skin_comment, water_intake_ml, sleep_hours, sleep_quality, diet_memo, menstrual_day, weather, temperature, humidity, memo'
      )
      .eq('user_id', userId)
      .order('log_date', { ascending: true }),
    supabase
      .from('daily_log_products')
      .select('daily_log_id, product:cosmetic_products(name)')
      .eq('user_id', userId),
  ])

  const productsByLog = new Map<string, string[]>()
  for (const u of (usagesRes.data ?? []) as unknown as {
    daily_log_id: string
    product: { name: string } | null
  }[]) {
    if (!u.product) continue
    const list = productsByLog.get(u.daily_log_id) ?? []
    list.push(u.product.name)
    productsByLog.set(u.daily_log_id, list)
  }

  return {
    headers: [
      '日付', '肌スコア', '髪スコア', 'スキンケア', 'ヘアケア', '使用コスメ', '肌の状態', '肌コメント',
      '水分(ml)', '睡眠(時間)', '睡眠の質', '食事メモ', '生理日', '天気', '気温', '湿度', 'メモ',
    ],
    rows: (logsRes.data ?? []).map((l) => [
      l.log_date, l.face_condition_score, l.hair_condition_score, l.face_items, l.hair_items,
      productsByLog.get(l.id) ?? [], l.skin_conditions, l.skin_comment, l.water_intake_ml,
      l.sleep_hours, l.sleep_quality, l.diet_memo, l.menstrual_day, l.weather, l.temperature,
      l.humidity, l.memo,
    ]),
  }
}

async function exportExpenses(userId: string): Promise<ExportTable> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('beauty_expenses')
    .select('expense_date, category, amount, memo')
    .eq('user_id', userId)
    .order('expense_date', { ascending: true })

  return {
    headers: ['日付', 'カテゴリ', '金額(円)', 'メモ'],
    rows: (data ?? []).map((e) => [e.expense_date, e.category, e.amount, e.memo]),
  }
}

async function exportTreatments(userId: string): Promise<ExportTable> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('beauty_treatments')
    .select('treatment_date, category, menu, amount, satisfaction, next_reservation_date, memo, salon:salons(name)')
    .eq('user_id', userId)
    .order('treatment_date', { ascending: true })

  return {
    headers: ['日付', 'サロン', 'カテゴリ', 'メニュー', '金額(円)', '満足度', '次回予約日', 'メモ'],
    rows: ((data ?? []) as unknown as {
      treatment_date: string
      category: string
      menu: string
      amount: number | null
      satisfaction: number | null
      next_reservation_date: string | null
      memo: string | null
      salon: { name: string } | null
    }[]).map((t) => [
      t.treatment_date, t.salon?.name ?? null, t.category, t.menu, t.amount, t.satisfaction,
      t.next_reservation_date, t.memo,
    ]),
  }
}

export async function getExportTable(userId: string, type: ExportType): Promise<ExportTable> {
  switch (type) {
    case 'daily-logs':
      return exportDailyLogs(userId)
    case 'expenses':
      return exportExpenses(userId)
    case 'treatments':
      return exportTreatments(userId)
  }
}
