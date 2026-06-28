export const THEMES = ['theme-pink', 'theme-blue', 'theme-orange'] as const
export type Theme = (typeof THEMES)[number]

export const THEME_STORAGE_KEY = 'beauty-log-theme'
export const DEFAULT_THEME: Theme = 'theme-pink'

export const THEME_LABELS: Record<Theme, string> = {
  'theme-pink': 'ピンク',
  'theme-blue': '水色',
  'theme-orange': '薄いオレンジ',
}

/** CSS で使うサンプルカラー（primary 相当） */
export const THEME_COLORS: Record<Theme, string> = {
  'theme-pink': 'oklch(0.58 0.22 0)',
  'theme-blue': 'oklch(0.56 0.20 210)',
  'theme-orange': 'oklch(0.62 0.18 45)',
}

/** HTML 要素にテーマクラスを適用し localStorage に保存 */
export function applyTheme(theme: Theme): void {
  const html = document.documentElement
  THEMES.forEach((t) => html.classList.remove(t))
  if (theme !== DEFAULT_THEME) {
    html.classList.add(theme)
  }
  localStorage.setItem(THEME_STORAGE_KEY, theme)
}

/** localStorage から現在のテーマを読み込む */
export function loadTheme(): Theme {
  if (typeof window === 'undefined') return DEFAULT_THEME
  const saved = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null
  return saved && (THEMES as readonly string[]).includes(saved)
    ? saved
    : DEFAULT_THEME
}
