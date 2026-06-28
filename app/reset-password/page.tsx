import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import ResetPasswordForm from './reset-password-form'

export default async function ResetPasswordPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>新しいパスワードを設定</CardTitle>
          <CardDescription>
            {user
              ? '新しいパスワードを入力してください'
              : 'リンクが無効または期限切れです'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user ? (
            <ResetPasswordForm />
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                パスワード再設定リンクの有効期限が切れている可能性があります。お手数ですが、もう一度再設定メールをリクエストしてください。
              </p>
              <Link href="/forgot-password">
                <Button type="button" variant="outline" className="w-full">
                  再設定メールを再送する
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
