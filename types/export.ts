/** エクスポートできるデータの種類 */
export const EXPORT_TYPES = ['daily-logs', 'expenses', 'treatments'] as const
export type ExportType = (typeof EXPORT_TYPES)[number]

export const EXPORT_TYPE_LABELS: Record<ExportType, string> = {
  'daily-logs': 'デイリーログ',
  expenses: '美容費',
  treatments: '施術記録',
}

export function isExportType(value: string | null): value is ExportType {
  return value !== null && (EXPORT_TYPES as readonly string[]).includes(value)
}
