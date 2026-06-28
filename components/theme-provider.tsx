'use client'

import { useEffect } from 'react'
import { loadTheme, applyTheme } from '@/lib/theme'

/**
 * アプリ起動時に localStorage からテーマを読み込んで適用する。
 * layout.tsx の <body> 内に一度だけ置く。
 * FOUC は layout.tsx の inline script で防いでいるため、
 * このコンポーネントは "クライアント側の再確認" として機能する。
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    applyTheme(loadTheme())
  }, [])

  return <>{children}</>
}
