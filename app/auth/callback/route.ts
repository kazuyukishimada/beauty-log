import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * 認証コールバック
 * メール確認・パスワードリセット・（将来の）OAuth の着地ルート。
 * Supabase から付与される `code` をセッションに交換し、`next` で指定された
 * ページへ遷移させる。
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/home'

  // オープンリダイレクト防止: 同一オリジン内の相対パスのみ許可
  const safeNext = next.startsWith('/') ? next : '/home'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${safeNext}`)
    }
  }

  // 交換に失敗した場合はエラー付きでログインへ
  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent('認証リンクが無効または期限切れです')}`
  )
}
