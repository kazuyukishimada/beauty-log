'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

// ログアウト
export async function logout() {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut()
  if (error) {
    console.error('Logout error:', error)
  }
  redirect('/login')
}

// 保存
export async function saveDailyLog(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  const logDate = formData.get('logDate') as string
  const faceConditionScore = formData.get('faceConditionScore')
    ? parseInt(formData.get('faceConditionScore') as string)
    : null
  const hairConditionScore = formData.get('hairConditionScore')
    ? parseInt(formData.get('hairConditionScore') as string)
    : null
  const faceItems = formData.getAll('faceItems') as string[]
  const hairItems = formData.getAll('hairItems') as string[]
  const memo = formData.get('memo') as string

  if (!logDate) {
    return { error: '日付が必要です' }
  }

  // バリデーション
  if (!faceConditionScore) {
    return { error: '肌の状態を選択してください' }
  }
  if (!hairConditionScore) {
    return { error: '髪の状態を選択してください' }
  }

  // 既存レコード確認
  const { data: existingLog } = await supabase
    .from('daily_logs')
    .select('id')
    .eq('user_id', user.id)
    .eq('log_date', logDate)
    .single()

  const logData: {
    user_id: string
    log_date: string
    face_condition_score: number | null
    hair_condition_score: number | null
    memo: string | null
    face_items: string[]
    hair_items: string[]
  } = {
    user_id: user.id,
    log_date: logDate,
    face_condition_score: faceConditionScore,
    hair_condition_score: hairConditionScore,
    memo: memo || null,
    face_items: faceItems,
    hair_items: hairItems,
  }

  if (existingLog) {
    // 更新
    const { error } = await supabase
      .from('daily_logs')
      .update(logData)
      .eq('id', existingLog.id)
    if (error) {
      return { error: error.message }
    }
  } else {
    // 新規登録
    const { error } = await supabase.from('daily_logs').insert(logData)
    if (error) {
      return { error: error.message }
    }
  }

  return { success: true }
}

// 日付別データ取得
export async function getDailyLog(logDate: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return null
  }

  const { data, error } = await supabase
    .from('daily_logs')
    .select('*')
    .eq('user_id', user.id)
    .eq('log_date', logDate)
    .single()

  if (error || !data) {
    return null
  }

  return data
}

// 月別データ取得
export async function getDailyLogsByMonth(year: number, month: number) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return []
  }

  // 月の最初と最後の日を計算
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const endDate = new Date(year, month, 0).toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('daily_logs')
    .select('log_date')
    .eq('user_id', user.id)
    .gte('log_date', startDate)
    .lte('log_date', endDate)

  if (error || !data) {
    return []
  }

  return data.map((log) => log.log_date)
}
