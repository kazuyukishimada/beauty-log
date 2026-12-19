'use client'

import { useState, useEffect, useRef } from 'react'
import { useActionState } from 'react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { X } from 'lucide-react'
import { saveDailyLog } from '@/app/actions/daily-log'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Accordion, AccordionItem } from '@/components/ui/accordion'
import { SkinConditionSection } from './skin-condition-section'
import { LifestyleSection } from './lifestyle-section'
import { EnvironmentSection } from './environment-section'
import { FEATURES } from '@/lib/features'
import { MemoSection } from './memo-section'
import { AllergySection } from './allergy-section'
import { UsedProductsSection } from './used-products-section'
import { saveDailyLogProductsByDate, getDailyLogProductsByDate } from '@/app/actions/cosmetic-product'
import type { CosmeticProduct, UsedFor } from '@/types/cosmetic-product'

interface AllergenItem {
  allergen_id: string
  name: string
}

interface UsedProductItem {
  productId: string
  usedFor: UsedFor
}

interface DailyLogFormProps {
  selectedDate: Date | null
  activeProducts?: CosmeticProduct[]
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
  activeProducts = [],
  initialData,
  userAllergens,
  onClose,
  onSave,
}: DailyLogFormProps) {
  const [selectedUsedProducts, setSelectedUsedProducts] = useState<UsedProductItem[]>([])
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

  // 日付変更時に製品紐づけをロード
  useEffect(() => {
    if (!selectedDate) return
    const logDate = format(selectedDate, 'yyyy-MM-dd')
    getDailyLogProductsByDate(logDate).then((items) => {
      setSelectedUsedProducts(
        items.map((item) => ({ productId: item.product_id, usedFor: item.used_for }))
      )
    })
  }, [selectedDate])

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

  const handleUsedProductToggle = (productId: string, usedFor: UsedFor) => {
    setSelectedUsedProducts((prev) => {
      const exists = prev.some((p) => p.productId === productId && p.usedFor === usedFor)
      return exists
        ? prev.filter((p) => !(p.productId === productId && p.usedFor === usedFor))
        : [...prev, { productId, usedFor }]
    })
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
      formData.append('allergyCheckIds', id)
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
    if (state && 'success' in state && selectedDate) {
      const logDate = format(selectedDate, 'yyyy-MM-dd')
      saveDailyLogProductsByDate(logDate, selectedUsedProducts).then(() => {
        onSaveRef.current?.()
        onCloseRef.current()
      })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="閉じる">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-4 border-t pt-4">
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

          <Accordion>
            <AccordionItem title="🧴 肌・髪の状態" defaultOpen>
              <div className="space-y-6 pt-2">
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
              </div>
            </AccordionItem>

            <AccordionItem title="🌿 ライフスタイル">
              <div className="space-y-6 pt-2">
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
              </div>
            </AccordionItem>

            {userAllergens.length > 0 && (
              <AccordionItem title="⚠️ アレルギーチェック">
                <div className="pt-2">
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
                </div>
              </AccordionItem>
            )}

            {FEATURES.weatherInput && (
              <AccordionItem title="🌤️ 環境（天気・気温・湿度）">
                <div className="space-y-6 pt-2">
                  <EnvironmentSection
                    weather={weather}
                    setWeather={setWeather}
                    temperature={temperature}
                    setTemperature={setTemperature}
                    humidity={humidity}
                    setHumidity={setHumidity}
                  />
                </div>
              </AccordionItem>
            )}

            {activeProducts.length > 0 && (
              <AccordionItem title="💄 使用したコスメ">
                <div className="pt-2">
                  <UsedProductsSection
                    activeProducts={activeProducts}
                    selectedProducts={selectedUsedProducts}
                    onToggle={handleUsedProductToggle}
                  />
                </div>
              </AccordionItem>
            )}

            <AccordionItem title="📝 メモ">
              <div className="pt-2">
                <MemoSection memo={memo} setMemo={setMemo} />
              </div>
            </AccordionItem>
          </Accordion>

          <div className="flex gap-2 pb-4 pt-2">
            <Button type="submit" className="flex-1">
              保存
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
