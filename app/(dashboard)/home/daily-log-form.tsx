'use client'

import { useState, useEffect } from 'react'
import { useActionState } from 'react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { saveDailyLog } from './actions'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface DailyLogFormProps {
  selectedDate: Date | null
  initialData?: {
    condition_score: number | null
    extra_items: string[]
    memo: string | null
  } | null
  onClose: () => void
  onSave?: () => void
}

const ITEM_OPTIONS = ['化粧水', '乳液', 'クリーム', 'パック', '美容液']

export default function DailyLogForm({
  selectedDate,
  initialData,
  onClose,
  onSave,
}: DailyLogFormProps) {
  const [conditionScore, setConditionScore] = useState<string>(
    initialData?.condition_score?.toString() || ''
  )
  const [selectedItems, setSelectedItems] = useState<string[]>(
    initialData?.extra_items || []
  )
  const [memo, setMemo] = useState(initialData?.memo || '')
  const [state, formAction] = useActionState(
    async (prevState: { error?: string; success?: boolean } | null, formData: FormData) => {
      return await saveDailyLog(formData)
    },
    null
  )

  useEffect(() => {
    if (initialData) {
      setConditionScore(initialData.condition_score?.toString() || '')
      setSelectedItems(initialData.extra_items || [])
      setMemo(initialData.memo || '')
    } else {
      setConditionScore('')
      setSelectedItems([])
      setMemo('')
    }
  }, [initialData])

  const handleItemToggle = (item: string) => {
    setSelectedItems((prev) =>
      prev.includes(item)
        ? prev.filter((i) => i !== item)
        : [...prev, item]
    )
  }

  const handleSubmit = async (formData: FormData) => {
    if (!selectedDate) return

    formData.set('logDate', format(selectedDate, 'yyyy-MM-dd'))
    if (conditionScore) {
      formData.set('conditionScore', conditionScore)
    }
    formData.set('memo', memo)
    selectedItems.forEach((item) => {
      formData.append('extraItems', item)
    })

    await formAction(formData)
  }

  useEffect(() => {
    if (state?.success && onSave) {
      onSave()
    }
  }, [state?.success, onSave])

  if (!selectedDate) return null

  return (
    <Card className="w-full h-full border-0 rounded-none shadow-none">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>記録を入力</CardTitle>
            <CardDescription>
              {format(selectedDate, 'yyyy年M月d日(E)', { locale: ja })}
            </CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            ×
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-6">
          {state?.error && (
            <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
              {state.error}
            </div>
          )}
          {state?.success && (
            <div className="rounded-md bg-green-500/15 p-3 text-sm text-green-600">
              保存しました
            </div>
          )}

          <div className="space-y-2">
            <Label>肌状態</Label>
            <ToggleGroup
              type="single"
              value={conditionScore}
              onValueChange={(value) => setConditionScore(value || '')}
            >
              {[1, 2, 3, 4, 5].map((score) => (
                <ToggleGroupItem key={score} value={score.toString()}>
                  {score}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className="space-y-2">
            <Label>使用アイテム</Label>
            <div className="flex flex-wrap gap-2">
              {ITEM_OPTIONS.map((item) => (
                <Badge
                  key={item}
                  variant={selectedItems.includes(item) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => handleItemToggle(item)}
                >
                  {item}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="memo">メモ</Label>
            <Textarea
              id="memo"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="メモを入力..."
              rows={4}
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              保存
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              キャンセル
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
