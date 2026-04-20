'use client'

import { useState, useEffect, useRef } from 'react'
import { useActionState } from 'react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { saveDailyLog } from '@/app/actions/daily-log'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { SkinConditionSection } from './skin-condition-section'
import { LifestyleSection } from './lifestyle-section'
import { EnvironmentSection } from './environment-section'
import { MemoSection } from './memo-section'
import { AllergySection } from './allergy-section'

interface AllergenItem {
  allergen_id: string
  name: string
}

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
    allergy_checks: string[]
  } | null
  userAllergens: AllergenItem[]
  onClose: () => void
  onSave?: () => void
}

export default function DailyLogForm({
  selectedDate,
  initialData,
  userAllergens,
  onClose,
  onSave,
}: DailyLogFormProps) {
  // 肌・髪の状態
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
  const [selectedSkinConditions, setSelectedSkinConditions] = useState<string[]>(
    initialData?.skin_conditions || []
  )
  const [skinComment, setSkinComment] = useState(initialData?.skin_comment || '')

  // ライフスタイル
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

  // 環境
  const [weather, setWeather] = useState(initialData?.weather || '')
  const [temperature, setTemperature] = useState<string>(
    initialData?.temperature?.toString() || ''
  )
  const [humidity, setHumidity] = useState<string>(
    initialData?.humidity?.toString() || ''
  )

  // メモ
  const [memo, setMemo] = useState(initialData?.memo || '')

  // アレルギーチェック
  const [checkedAllergenIds, setCheckedAllergenIds] = useState<string[]>(
    initialData?.allergy_checks || []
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
      setCheckedAllergenIds(initialData.allergy_checks || [])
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
      setCheckedAllergenIds([])
    }
  }, [initialData])

  const handleItemToggle = (
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => (item: string) => {
    setter((prev) =>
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
    checkedAllergenIds.forEach((id) => {
      formData.append('allergyChecks', id)
    })

    await formAction(formData)
  }

  const onSaveRef = useRef(onSave)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onSaveRef.current = onSave
    onCloseRef.current = onClose
  }, [onSave, onClose])

  useEffect(() => {
    if (state && 'success' in state) {
      onSaveRef.current?.()
      onCloseRef.current()
    }
  }, [state])

  if (!selectedDate) return null

  return (
    <Card className="w-full">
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
          {state && 'success' in state && (
            <div className="rounded-md bg-green-500/15 p-3 text-sm text-green-600">
              保存しました
            </div>
          )}

          <SkinConditionSection
            faceConditionScore={faceConditionScore}
            setFaceConditionScore={setFaceConditionScore}
            hairConditionScore={hairConditionScore}
            setHairConditionScore={setHairConditionScore}
            selectedFaceItems={selectedFaceItems}
            onFaceItemToggle={handleItemToggle(setSelectedFaceItems)}
            selectedHairItems={selectedHairItems}
            onHairItemToggle={handleItemToggle(setSelectedHairItems)}
            selectedSkinConditions={selectedSkinConditions}
            onSkinConditionToggle={handleItemToggle(setSelectedSkinConditions)}
            skinComment={skinComment}
            setSkinComment={setSkinComment}
          />

          <LifestyleSection
            waterIntakeMl={waterIntakeMl}
            setWaterIntakeMl={setWaterIntakeMl}
            sleepHours={sleepHours}
            setSleepHours={setSleepHours}
            sleepQuality={sleepQuality}
            setSleepQuality={setSleepQuality}
            dietMemo={dietMemo}
            setDietMemo={setDietMemo}
            menstrualDay={menstrualDay}
            setMenstrualDay={setMenstrualDay}
          />

          <AllergySection
            userAllergens={userAllergens}
            checkedAllergenIds={checkedAllergenIds}
            onAllergenToggle={(allergenId) => {
              setCheckedAllergenIds((prev) =>
                prev.includes(allergenId)
                  ? prev.filter((id) => id !== allergenId)
                  : [...prev, allergenId]
              )
            }}
          />

          <EnvironmentSection
            weather={weather}
            setWeather={setWeather}
            temperature={temperature}
            setTemperature={setTemperature}
            humidity={humidity}
            setHumidity={setHumidity}
          />

          <MemoSection memo={memo} setMemo={setMemo} />

          <div className="flex gap-2 pb-8">
            <Button type="submit" className="flex-1">
              保存
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
