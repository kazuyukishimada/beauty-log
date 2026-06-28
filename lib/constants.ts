/**
 * 美容費カテゴリ
 */
export const BEAUTY_EXPENSE_CATEGORIES = [
  'スキンケア',
  'メイク',
  'ヘアケア',
  'ネイル',
  'エステ・サロン',
  'サプリ・内側ケア',
  'その他',
] as const

/**
 * 施術・サロン・リマインダー共通カテゴリ
 */
export const TREATMENT_CATEGORIES = [
  'エステ',
  '美容皮膚科',
  'ネイル',
  'まつげサロン',
  'その他',
] as const

/**
 * スキンケアアイテム選択肢
 */
export const FACE_ITEM_OPTIONS = [
  '化粧水',
  '乳液',
  'クリーム',
  'パック',
  '美容液',
] as const

/**
 * ヘアケアアイテム選択肢
 */
export const HAIR_ITEM_OPTIONS = [
  'シャンプー',
  'リンス',
  'コンディショナー',
  'ヘアオイル',
] as const

/**
 * 肌の症状選択肢
 */
export const SKIN_CONDITION_OPTIONS = [
  '乾燥',
  'テカリ',
  'ニキビ',
  '赤み',
  'かゆみ',
  'くすみ',
  '毛穴',
  'シミ',
] as const

/**
 * 天気選択肢
 */
export const WEATHER_OPTIONS = ['晴れ', '曇り', '雨', '雪'] as const

/**
 * 美容費カテゴリ別の色
 */
export const EXPENSE_CATEGORY_COLORS: Record<string, string> = {
  'スキンケア': '#ec4899',
  'メイク': '#f97316',
  'ヘアケア': '#0ea5e9',
  'ネイル': '#a855f7',
  'エステ・サロン': '#10b981',
  'サプリ・内側ケア': '#eab308',
  'その他': '#6b7280',
}

/**
 * コスメカテゴリ
 */
export const COSMETIC_CATEGORIES = [
  { value: 'skincare', label: 'スキンケア' },
  { value: 'haircare', label: 'ヘアケア' },
  { value: 'makeup', label: 'メイク' },
  { value: 'body', label: 'ボディケア' },
  { value: 'other', label: 'その他' },
] as const

export const COSMETIC_CATEGORY_LABELS: Record<string, string> = {
  skincare: 'スキンケア',
  haircare: 'ヘアケア',
  makeup: 'メイク',
  body: 'ボディケア',
  other: 'その他',
}

/**
 * フォールバック用カラーパレット
 */
export const CHART_FALLBACK_COLORS = [
  '#ec4899',
  '#0ea5e9',
  '#f97316',
  '#a855f7',
  '#10b981',
  '#eab308',
  '#6b7280',
] as const
