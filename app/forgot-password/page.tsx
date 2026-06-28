'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { requestPasswordReset } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default function ForgotPasswordPage() {
  const [state, formAction] = useActionState(requestPasswordReset, null)

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>パスワードをお忘れですか？</CardTitle>
          <CardDescription>
            登録済みのメールアドレスに再設定用リンクを送信します
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            {state?.error && (
              <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                {state.error}
              </div>
            )}
            {state?.message && (
              <div className="rounded-md bg-green-500/15 p-3 text-sm text-green-700">
                {state.message}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">メールアドレス</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="example@email.com"
                required
              />
            </div>
            <Button type="submit" className="w-full">
              再設定メールを送信
            </Button>
          </form>
          <div className="mt-4 text-center">
            <Link href="/login">
              <Button type="button" variant="outline" className="w-full">
                ログイン画面へ戻る
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
