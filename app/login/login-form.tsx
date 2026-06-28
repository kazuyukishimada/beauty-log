'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { login } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginForm({
  message,
  errorMessage,
}: {
  message?: string
  errorMessage?: string
}) {
  const [state, formAction] = useActionState(login, null)

  return (
    <form action={formAction} className="space-y-4">
      {message && (
        <div className="rounded-md bg-green-500/15 p-3 text-sm text-green-700">
          {message}
        </div>
      )}
      {(state?.error || errorMessage) && (
        <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
          {state?.error || errorMessage}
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
      </div>
      <Button type="submit" className="w-full">
        ログイン
      </Button>
      <div className="text-center">
        <Link
          href="/forgot-password"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          パスワードをお忘れですか？
        </Link>
      </div>
      <div className="mt-4 text-center">
        <Link href="/signup">
          <Button type="button" variant="outline" className="w-full">
            新規登録
          </Button>
        </Link>
      </div>
    </form>
  )
}
