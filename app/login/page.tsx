import { createClient } from '@/lib/supabase/server'
import LoginForm from './login-form'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { logout } from '@/app/actions/auth'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ force?: string; message?: string; error?: string }>
}) {
  const { force, message, error } = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // force=trueパラメータがあり、認証済みの場合
  if (force === 'true' && user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-24">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>ログイン</CardTitle>
            <CardDescription>
              既にログイン済みです
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              ログイン中のユーザー: {user.email}
            </p>
            <p className="text-sm text-muted-foreground">
              別のアカウントでログインする場合は、一度ログアウトしてください。
            </p>
            <form action={logout}>
              <Button type="submit" variant="outline" className="w-full">
                ログアウト
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>ログイン</CardTitle>
          <CardDescription>
            メールアドレスとパスワードを入力してください
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm message={message} errorMessage={error} />
        </CardContent>
      </Card>
    </main>
  )
}