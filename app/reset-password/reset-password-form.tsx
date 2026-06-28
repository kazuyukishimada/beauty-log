'use client'

import { useActionState } from 'react'
import { resetPassword } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ResetPasswordForm() {
  const [state, formAction] = useActionState(resetPassword, null)

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
          {state.error}
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="password">新しいパスワード</Label>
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
        <Label htmlFor="passwordConfirm">新しいパスワード（確認）</Label>
        <Input
          id="passwordConfirm"
          name="passwordConfirm"
          type="password"
          placeholder="••••••••••"
          required
        />
      </div>
      <Button type="submit" className="w-full">
        パスワードを更新
      </Button>
    </form>
  )
}
