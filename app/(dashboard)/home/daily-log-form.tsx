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
    face_condition_score: number | null
    hair_condition_score: number | null
    face_items: string[]
    hair_items: string[]
    memo: string | null
  } | null
  onClose: () => void
  onSave?: () => void
}

const FACE_ITEM_OPTIONS = ['化粧水', '乳液', 'クリーム', 'パック', '美容液']
const HAIR_ITEM_OPTIONS = ['シャンプー', 'リンス', 'コンディショナー', 'ヘアオイル']

export default function DailyLogForm({
  selectedDate,
  initialData,
  onClose,
  onSave,
}: DailyLogFormProps) {
  const [faceConditionScore, setFaceConditionScore] = useState<string>(
    initialData?.face_condition_score?.toString() || ''
  )
  const [hairConditionScore, setHairConditionScore] = useState<string>(
    initialData?.hair_condition_score?.toString() || ''
  )
  const [selectedFaceItems, setSelectedFaceItems] = useState<string[]>(
    initialData?.face_items || []
  )
  const [selectedHairItems, setSelectedHairItems] = useState<string[]>(
    initialData?.hair_items || []
  )
  const [memo, setMemo] = useState(initialData?.memo || '')
  const [state, formAction] = useActionState(
    async (prevState: { error?: string; success?: boolean } | null, formData: FormData) => {
      return await saveDailyLog(formData)
    },
    null
  )

  // initialDataが変更されたときに状態を同期
  // これは外部システム（親コンポーネントから渡されるprops）とReactの状態を同期するためのもの
  useEffect(() => {
    if (initialData) {
      setFaceConditionScore(initialData.face_condition_score?.toString() || '')
      setHairConditionScore(initialData.hair_condition_score?.toString() || '')
      setSelectedFaceItems(initialData.face_items || [])
      setSelectedHairItems(initialData.hair_items || [])
      setMemo(initialData.memo || '')
    } else {
      setFaceConditionScore('')
      setHairConditionScore('')
      setSelectedFaceItems([])
      setSelectedHairItems([])
      setMemo('')
    }
  }, [initialData])

  const handleFaceItemToggle = (item: string) => {
    setSelectedFaceItems((prev) =>
      prev.includes(item)
        ? prev.filter((i) => i !== item)
        : [...prev, item]
    )
  }

  const handleHairItemToggle = (item: string) => {
    setSelectedHairItems((prev) =>
      prev.includes(item)
        ? prev.filter((i) => i !== item)
        : [...prev, item]
    )
  }

  const handleSubmit = async (formData: FormData) => {
    if (!selectedDate) return

    formData.set('logDate', format(selectedDate, 'yyyy-MM-dd'))
    if (faceConditionScore) {
      formData.set('faceConditionScore', faceConditionScore)
    }
    if (hairConditionScore) {
      formData.set('hairConditionScore', hairConditionScore)
    }
    formData.set('memo', memo)
    selectedFaceItems.forEach((item) => {
      formData.append('faceItems', item)
    })
    selectedHairItems.forEach((item) => {
      formData.append('hairItems', item)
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
        <form action={handleSubmit} className="space-y-10 border-t pt-5">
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
            <Label>肌の状態</Label>
            <ToggleGroup
              type="single"
              value={faceConditionScore}
              onValueChange={(value) => setFaceConditionScore(value || '')}
            >
              {[1, 2, 3, 4, 5].map((score) => (
                <ToggleGroupItem key={score} value={score.toString()}>
                  {score}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className="space-y-2">
            <Label>スキンケアアイテム</Label>
            <div className="flex flex-wrap gap-2">
              {FACE_ITEM_OPTIONS.map((item) => (
                <Badge
                  key={item}
                  variant={selectedFaceItems.includes(item) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => handleFaceItemToggle(item)}
                >
                  {item}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>髪の状態</Label>
            <ToggleGroup
              type="single"
              value={hairConditionScore}
              onValueChange={(value) => setHairConditionScore(value || '')}
            >
              {[1, 2, 3, 4, 5].map((score) => (
                <ToggleGroupItem key={score} value={score.toString()}>
                  {score}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className="space-y-2">
            <Label>ヘアケアアイテム</Label>
            <div className="flex flex-wrap gap-2">
              {HAIR_ITEM_OPTIONS.map((item) => (
                <Badge
                  key={item}
                  variant={selectedHairItems.includes(item) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => handleHairItemToggle(item)}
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
              rows={2}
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
