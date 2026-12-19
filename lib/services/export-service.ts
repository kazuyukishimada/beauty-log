/**
 * CSV 生成（エクスポート用）
 *
 * - Excel で文字化けしないよう UTF-8 BOM を付ける
 * - 改行・カンマ・ダブルクォートを含む値はクォートしてエスケープする
 * - CSV インジェクション対策: = + - @ タブ CR で始まる文字列は先頭に ' を付ける
 */

export type CsvValue = string | number | boolean | null | undefined | string[]

const FORMULA_PREFIX = /^[=+\-@\t\r]/

export function toCsvCell(value: CsvValue): string {
  if (value === null || value === undefined) return ''
  let text = Array.isArray(value) ? value.join(' / ') : String(value)
  if (typeof value === 'string' || Array.isArray(value)) {
    if (FORMULA_PREFIX.test(text)) text = `'${text}`
  }
  if (/[",\r\n]/.test(text)) {
    text = `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function toCsv(headers: string[], rows: CsvValue[][]): string {
  const lines = [headers, ...rows].map((row) => row.map(toCsvCell).join(','))
  return '\uFEFF' + lines.join('\r\n') + '\r\n'
}
