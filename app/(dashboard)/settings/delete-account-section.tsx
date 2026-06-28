'use client'

import { useState, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { AlertTriangle } from 'lucide-react'
import { deleteAccount } from '@/app/actions/account'

const CONFIRM_WORD = '削除'

export default function DeleteAccountSection() {
  const [confirmText, setConfirmText] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const canDelete = confirmText.trim() === CONFIRM_WORD

  const handleConfirm = () => {
    setError(null)
    startTransition(async () => {
      // 成功時はサーバー側で /?deleted=1 にリダイレクトされる
      const result = await deleteAccount()
      if (result?.error) {
        setError(result.error)
      }
    })
  }

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-destructive">
          <AlertTriangle className="w-5 h-5" />
          退会（アカウント削除）
        </CardTitle>
        <CardDescription>
          退会するとアカウントとすべての記録データ（デイリーログ・施術記録・美容費・コスメ・設定など）が完全に削除されます。この操作は取り消せません。
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="delete-confirm">
            退会する場合は「{CONFIRM_WORD}」と入力してください
          </Label>
          <Input
            id="delete-confirm"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={CONFIRM_WORD}
            autoComplete="off"
            className="max-w-xs"
          />
        </div>
        <Button
          variant="destructive"
          disabled={!canDelete || isPending}
          onClick={() => setDialogOpen(true)}
        >
          {isPending ? '退会処理中...' : 'アカウントを削除して退会する'}
        </Button>
      </CardContent>

      <AlertDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="本当に退会しますか？"
        description="すべてのデータが完全に削除され、元に戻すことはできません。"
        confirmLabel="退会する"
        cancelLabel="キャンセル"
        destructive
        onConfirm={handleConfirm}
      />
    </Card>
  )
}
