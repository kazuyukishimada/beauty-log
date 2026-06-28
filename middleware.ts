import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/middleware'

// 保護されたルート（認証必須）
// (dashboard) ルートグループ配下のページはすべて認証必須にする。
// ※ ルートグループ名 (dashboard) は URL には現れないため、実パスを列挙する。
const protectedRoutes = [
  '/home',
  '/settings',
  '/cosmetics',
  '/report',
  '/beauty-treatments',
  '/beauty-expenses',
]

// 公開ルート（認証済みの場合は/homeにリダイレクト）
const publicRoutes = ['/login', '/signup']

export async function middleware(request: NextRequest) {
  const { supabase, response } = await createClient(request)

  // セッションをリフレッシュ
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // 保護されたルートへのアクセスチェック
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  )

  // ユーザー固有ページのチェック（例: /users/[userId]）
  const isUserSpecificRoute = pathname.startsWith('/users/')

  // 保護されたルートに未認証でアクセスしようとした場合
  if (isProtectedRoute && !user) {
    const redirectUrl = new URL('/login', request.url)
    redirectUrl.searchParams.set('redirectedFrom', pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // ユーザー固有ページのチェック
  if (isUserSpecificRoute && user) {
    const userIdFromPath = pathname.split('/')[2] // /users/[userId] から userId を取得
    if (userIdFromPath && userIdFromPath !== user.id) {
      // 他のユーザーのページにアクセスしようとした場合
      const redirectUrl = new URL('/login', request.url)
      return NextResponse.redirect(redirectUrl)
    }
  }

  // 認証済みユーザーが公開ルート（/login、/signup）にアクセスした場合
  // force=trueクエリパラメータがある場合はリダイレクトしない（明示的にログイン画面にアクセスしたい場合）
  const forceParam = request.nextUrl.searchParams.get('force')
  if (publicRoutes.includes(pathname) && user && forceParam !== 'true') {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
