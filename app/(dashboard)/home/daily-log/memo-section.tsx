'use client'

import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

interface MemoSectionProps {
  memo: string
  setMemo: (value: string) => void
}

export function MemoSection({ memo, setMemo }: MemoSectionProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="memo">メモ</Label>
      <Textarea
        id="memo"
        value={memo}
        onChange={(e) => setMemo(e.target.value)}
        placeholder="メモを入力..."
        rows={2}
      />
    </div>
  )
}
