'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { signup } from '@/app/actions/auth'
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

export default function SignupPage() {
  const [state, formAction] = useActionState(signup, null)

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>新規登録</CardTitle>
          <CardDescription>
            アカウントを作成して、Beauty Logを始めましょう
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            {state?.error && (
              <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                {state.error}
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
            <div className="space-y-2">
              <Label htmlFor="password">パスワード</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••••"
                required
              />
              <p className="text-xs text-muted-foreground">
                ※大小英数字を含む8文字以上で入力してください
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">ニックネーム</Label>
              <Input
                id="name"
                name="name"
                type="text"
                // placeholder=""
                required
              />
            </div>
            <Button type="submit" className="w-full">
              新規登録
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
