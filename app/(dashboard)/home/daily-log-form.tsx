'use client'

import { useState, useEffect, useRef } from 'react'
import { useActionState } from 'react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { saveDailyLog } from '@/app/actions/daily-log'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Droplets,
  Moon,
  Utensils,
  Heart,
  Cloud,
} from 'lucide-react'

interface DailyLogFormProps {
  selectedDate: Date | null
  initialData?: {
    face_condition_score: number | null
    hair_condition_score: number | null
    face_items: string[]
    hair_items: string[]
    memo: string | null
    skin_conditions: string[]
    skin_comment: string | null
    water_intake_ml: number | null
    sleep_hours: number | null
    sleep_quality: number | null
    diet_memo: string | null
    menstrual_day: number | null
    weather: string | null
    temperature: number | null
    humidity: number | null
  } | null
  onClose: () => void
  onSave?: () => void
}

const FACE_ITEM_OPTIONS = ['化粧水', '乳液', 'クリーム', 'パック', '美容液']
const HAIR_ITEM_OPTIONS = ['シャンプー', 'リンス', 'コンディショナー', 'ヘアオイル']
const SKIN_CONDITION_OPTIONS = ['乾燥', 'テカリ', 'ニキビ', '赤み', 'かゆみ', 'くすみ', '毛穴', 'シミ']
const WEATHER_OPTIONS = ['晴れ', '曇り', '雨', '雪']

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

  // 拡張フィールド
  const [selectedSkinConditions, setSelectedSkinConditions] = useState<string[]>(
    initialData?.skin_conditions || []
  )
  const [skinComment, setSkinComment] = useState(initialData?.skin_comment || '')
  const [waterIntakeMl, setWaterIntakeMl] = useState<string>(
    initialData?.water_intake_ml?.toString() || ''
  )
  const [sleepHours, setSleepHours] = useState<string>(
    initialData?.sleep_hours?.toString() || ''
  )
  const [sleepQuality, setSleepQuality] = useState<string>(
    initialData?.sleep_quality?.toString() || ''
  )
  const [dietMemo, setDietMemo] = useState(initialData?.diet_memo || '')
  const [menstrualDay, setMenstrualDay] = useState<string>(
    initialData?.menstrual_day?.toString() || ''
  )
  const [weather, setWeather] = useState(initialData?.weather || '')
  const [temperature, setTemperature] = useState<string>(
    initialData?.temperature?.toString() || ''
  )
  const [humidity, setHumidity] = useState<string>(
    initialData?.humidity?.toString() || ''
  )

  const [state, formAction] = useActionState(
    async (prevState: { error?: string; success?: boolean } | null, formData: FormData) => {
      return await saveDailyLog(formData)
    },
    null
  )

  // initialDataが変更されたときに状態を同期
  useEffect(() => {
    if (initialData) {
      setFaceConditionScore(initialData.face_condition_score?.toString() || '')
      setHairConditionScore(initialData.hair_condition_score?.toString() || '')
      setSelectedFaceItems(initialData.face_items || [])
      setSelectedHairItems(initialData.hair_items || [])
      setMemo(initialData.memo || '')
      setSelectedSkinConditions(initialData.skin_conditions || [])
      setSkinComment(initialData.skin_comment || '')
      setWaterIntakeMl(initialData.water_intake_ml?.toString() || '')
      setSleepHours(initialData.sleep_hours?.toString() || '')
      setSleepQuality(initialData.sleep_quality?.toString() || '')
      setDietMemo(initialData.diet_memo || '')
      setMenstrualDay(initialData.menstrual_day?.toString() || '')
      setWeather(initialData.weather || '')
      setTemperature(initialData.temperature?.toString() || '')
      setHumidity(initialData.humidity?.toString() || '')
    } else {
      setFaceConditionScore('')
      setHairConditionScore('')
      setSelectedFaceItems([])
      setSelectedHairItems([])
      setMemo('')
      setSelectedSkinConditions([])
      setSkinComment('')
      setWaterIntakeMl('')
      setSleepHours('')
      setSleepQuality('')
      setDietMemo('')
      setMenstrualDay('')
      setWeather('')
      setTemperature('')
      setHumidity('')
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

  const handleSkinConditionToggle = (item: string) => {
    setSelectedSkinConditions((prev) =>
      prev.includes(item)
        ? prev.filter((i) => i !== item)
        : [...prev, item]
    )
  }

  // 保存ボタン押下処理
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

    // 拡張フィールド
    selectedSkinConditions.forEach((item) => {
      formData.append('skinConditions', item)
    })
    if (skinComment) formData.set('skinComment', skinComment)
    if (waterIntakeMl) formData.set('waterIntakeMl', waterIntakeMl)
    if (sleepHours) formData.set('sleepHours', sleepHours)
    if (sleepQuality) formData.set('sleepQuality', sleepQuality)
    if (dietMemo) formData.set('dietMemo', dietMemo)
    if (menstrualDay) formData.set('menstrualDay', menstrualDay)
    if (weather) formData.set('weather', weather)
    if (temperature) formData.set('temperature', temperature)
    if (humidity) formData.set('humidity', humidity)

    await formAction(formData)
  }

  const onSaveRef = useRef(onSave)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onSaveRef.current = onSave
    onCloseRef.current = onClose
  }, [onSave, onClose])

  useEffect(() => {
    if (state?.success) {
      onSaveRef.current?.()
      onCloseRef.current()
    }
  }, [state])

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

          {/* 肌の症状（選択式） */}
          <div className="space-y-2">
            <Label>肌の症状</Label>
            <div className="flex flex-wrap gap-2">
              {SKIN_CONDITION_OPTIONS.map((item) => (
                <Badge
                  key={item}
                  variant={selectedSkinConditions.includes(item) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => handleSkinConditionToggle(item)}
                >
                  {item}
                </Badge>
              ))}
            </div>
          </div>

          {/* 肌のコメント */}
          <div className="space-y-2">
            <Label htmlFor="skinComment">肌の状態コメント</Label>
            <Textarea
              id="skinComment"
              value={skinComment}
              onChange={(e) => setSkinComment(e.target.value)}
              placeholder="肌の状態について自由にメモ..."
              rows={2}
            />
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

          {/* 水分摂取量 */}
          <div className="space-y-2">
            <Label htmlFor="waterIntakeMl" className="flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-blue-500" />
              水分摂取量（ml）
            </Label>
            <Input
              id="waterIntakeMl"
              type="number"
              min={0}
              max={10000}
              value={waterIntakeMl}
              onChange={(e) => setWaterIntakeMl(e.target.value)}
              placeholder="例: 2000"
            />
          </div>

          {/* 睡眠 */}
          <div className="space-y-2">
            <Label className="flex items-center gap-1.5">
              <Moon className="w-4 h-4 text-indigo-500" />
              睡眠
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="sleepHours" className="text-xs text-muted-foreground">
                  睡眠時間（時間）
                </Label>
                <Input
                  id="sleepHours"
                  type="number"
                  min={0}
                  max={24}
                  step={0.5}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  placeholder="例: 7.5"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">睡眠の質</Label>
                <ToggleGroup
                  type="single"
                  value={sleepQuality}
                  onValueChange={(value) => setSleepQuality(value || '')}
                >
                  {[1, 2, 3, 4, 5].map((score) => (
                    <ToggleGroupItem key={score} value={score.toString()} className="text-xs px-2 h-8">
                      {score}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
            </div>
          </div>

          {/* 食事記録 */}
          <div className="space-y-2">
            <Label htmlFor="dietMemo" className="flex items-center gap-1.5">
              <Utensils className="w-4 h-4 text-orange-500" />
              食事メモ
            </Label>
            <Textarea
              id="dietMemo"
              value={dietMemo}
              onChange={(e) => setDietMemo(e.target.value)}
              placeholder="今日の食事内容をメモ..."
              rows={2}
            />
          </div>

          {/* 生理周期（任意） */}
          <div className="space-y-2">
            <Label htmlFor="menstrualDay" className="flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-rose-500" />
              生理周期（任意）
            </Label>
            <Input
              id="menstrualDay"
              type="number"
              min={1}
              max={45}
              value={menstrualDay}
              onChange={(e) => setMenstrualDay(e.target.value)}
              placeholder="周期日数（例: 3）"
            />
          </div>

          {/* 天気・気温・湿度 */}
          <div className="space-y-2">
            <Label className="flex items-center gap-1.5">
              <Cloud className="w-4 h-4 text-gray-500" />
              天気・気温・湿度
            </Label>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {WEATHER_OPTIONS.map((w) => (
                  <Badge
                    key={w}
                    variant={weather === w ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => setWeather(weather === w ? '' : w)}
                  >
                    {w}
                  </Badge>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="temperature" className="text-xs text-muted-foreground">
                    気温（℃）
                  </Label>
                  <Input
                    id="temperature"
                    type="number"
                    min={-30}
                    max={50}
                    step={0.5}
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    placeholder="例: 25"
                  />
                </div>
                <div>
                  <Label htmlFor="humidity" className="text-xs text-muted-foreground">
                    湿度（%）
                  </Label>
                  <Input
                    id="humidity"
                    type="number"
                    min={0}
                    max={100}
                    value={humidity}
                    onChange={(e) => setHumidity(e.target.value)}
                    placeholder="例: 60"
                  />
                </div>
              </div>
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
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
