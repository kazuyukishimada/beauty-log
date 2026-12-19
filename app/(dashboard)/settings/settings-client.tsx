'use client'

import { useState, useEffect } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { GripVertical, Save, Sparkles, Scissors, Droplets, Moon, Utensils, Heart, Cloud, AlertTriangle, Check, Palette } from 'lucide-react'
import { getUserCheckItems, saveUserCheckItems } from '@/app/actions/check-items'
import { FEATURES } from '@/lib/features'
import { getUserAllergens, saveUserAllergens } from '@/app/actions/allergen'
import { THEMES, THEME_LABELS, THEME_COLORS, applyTheme, loadTheme, type Theme } from '@/lib/theme'
import DeleteAccountSection from './delete-account-section'
import PlanSection from './plan-section'
import ExportSection from './export-section'
import { cn } from '@/lib/utils'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface CheckItemMaster {
  id: string
  label: string
  category: 'morning' | 'night'
  sort_order: number
}

interface UserCheckItem {
  id: string
  master_item_id: string
  label: string
  category: 'morning' | 'night'
  sort_order: number
}

interface AllergenMaster {
  id: string
  name: string
  category: 'specific_8' | 'recommended_20' | 'pollen'
  sort_order: number
}

interface UserAllergenItem {
  id: string
  allergen_id: string
  name: string
  category: 'specific_8' | 'recommended_20' | 'pollen'
}

interface SettingsClientProps {
  initialMasters: CheckItemMaster[]
  initialUserItems: UserCheckItem[]
  initialAllergenMasters: AllergenMaster[]
  initialUserAllergens: UserAllergenItem[]
}

// ドラッグ可能なアイテムコンポーネント
function SortableItem({ item, index }: { item: UserCheckItem; index: number }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.master_item_id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 p-2 border rounded-md bg-white"
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing touch-none p-1 hover:bg-gray-100 rounded"
      >
        <GripVertical className="h-5 w-5 text-gray-400" />
      </button>
      <div className="flex items-center gap-2 flex-1">
        <span className="text-sm text-muted-foreground w-6">
          {index + 1}
        </span>
        <span className="text-sm font-medium">{item.label}</span>
      </div>
    </div>
  )
}

export default function SettingsClient({ initialMasters, initialUserItems, initialAllergenMasters, initialUserAllergens }: SettingsClientProps) {
  const [category, setCategory] = useState<'morning' | 'night'>('morning')
  const [masters] = useState<CheckItemMaster[]>(initialMasters)
  const [userItems, setUserItems] = useState<UserCheckItem[]>(initialUserItems)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  // テーマ設定
  const [currentTheme, setCurrentTheme] = useState<Theme>('theme-pink')
  useEffect(() => {
    setCurrentTheme(loadTheme())
  }, [])

  const handleThemeChange = (theme: Theme) => {
    applyTheme(theme)
    setCurrentTheme(theme)
  }

  // アレルギー設定
  const [allergenMasters] = useState<AllergenMaster[]>(initialAllergenMasters)
  const [selectedAllergenIds, setSelectedAllergenIds] = useState<Set<string>>(
    new Set(initialUserAllergens.map((ua) => ua.allergen_id))
  )
  const [isAllergySaving, setIsAllergySaving] = useState(false)
  const [allergySaveMessage, setAllergySaveMessage] = useState<string | null>(null)

  // ドラッグ&ドロップのセンサー設定
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8pxドラッグしたら開始（誤操作防止）
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // NOTE:
  // この画面ではチェックリスト項目は `mst_check_items` で定義されたマスタからのみ選択できる。
  // 自由入力で新しい項目を作成する UI／機能はあえて用意していない仕様。

  // カテゴリ別のマスタ項目
  const categoryMasters = masters.filter((m) => m.category === category)
  
  // カテゴリ別のユーザー選択項目（sort_order順）
  const categoryUserItems = userItems
    .filter((item) => item.category === category)
    .sort((a, b) => a.sort_order - b.sort_order)

  // 選択されているマスタ項目のIDセット
  const selectedMasterIds = new Set(categoryUserItems.map((item) => item.master_item_id))

  // チェックボックスの変更ハンドラー
  const handleCheckboxChange = (masterId: string, checked: boolean) => {
    if (checked) {
      // 追加: 最大のsort_order + 1
      const maxSortOrder = categoryUserItems.length > 0
        ? Math.max(...categoryUserItems.map((item) => item.sort_order))
        : 0
      
      const master = categoryMasters.find((m) => m.id === masterId)
      if (master) {
        const newItem: UserCheckItem = {
          id: '', // 一時的なID
          master_item_id: masterId,
          label: master.label,
          category: category,
          sort_order: maxSortOrder + 1,
        }
        setUserItems((prev) => [...prev, newItem])
      }
    } else {
      // 削除
      setUserItems((prev) => prev.filter((item) => item.master_item_id !== masterId))
    }
  }

  // ドラッグ終了時の処理
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over || active.id === over.id) {
      return
    }

    const oldIndex = categoryUserItems.findIndex(
      (item) => item.master_item_id === active.id
    )
    const newIndex = categoryUserItems.findIndex(
      (item) => item.master_item_id === over.id
    )

    if (oldIndex !== -1 && newIndex !== -1) {
      const reorderedItems = arrayMove(categoryUserItems, oldIndex, newIndex)
      
      // sort_orderを更新
      const updatedItems = reorderedItems.map((item, index) => ({
        ...item,
        sort_order: index + 1,
      }))

      // 他のカテゴリの項目と結合
      const otherItems = userItems.filter((item) => item.category !== category)
      setUserItems([...otherItems, ...updatedItems])
    }
  }

  // 保存
  const handleSave = async () => {
    setIsSaving(true)
    setSaveMessage(null)

    // sort_orderを再計算（連番にする）
    const allUserItems = userItems.map((item) => {
      const categoryItems = userItems.filter((i) => i.category === item.category)
      const categoryIndex = categoryItems
        .sort((a, b) => a.sort_order - b.sort_order)
        .findIndex((i) => i.master_item_id === item.master_item_id)
      
      return {
        master_item_id: item.master_item_id,
        category: item.category,
        sort_order: categoryIndex + 1,
      }
    })

    const result = await saveUserCheckItems(allUserItems)

    if (result.error) {
      setSaveMessage(`エラー: ${result.error}`)
    } else {
      setSaveMessage('保存しました')
      // データを再取得
      const updatedUserItems = await getUserCheckItems()
      setUserItems(updatedUserItems)
    }

    setIsSaving(false)
    
    // メッセージを3秒後に消す
    setTimeout(() => {
      setSaveMessage(null)
    }, 3000)
  }

  // アレルギーチェックボックスの変更
  const handleAllergenToggle = (allergenId: string, checked: boolean) => {
    setSelectedAllergenIds((prev) => {
      const next = new Set(prev)
      if (checked) {
        next.add(allergenId)
      } else {
        next.delete(allergenId)
      }
      return next
    })
  }

  // アレルギー設定保存
  const handleAllergySave = async () => {
    setIsAllergySaving(true)
    setAllergySaveMessage(null)

    const result = await saveUserAllergens(Array.from(selectedAllergenIds))

    if (result.error) {
      setAllergySaveMessage(`エラー: ${result.error}`)
    } else {
      setAllergySaveMessage('保存しました')
      // データを再取得
      const updatedAllergens = await getUserAllergens()
      setSelectedAllergenIds(new Set(updatedAllergens.map((ua) => ua.allergen_id)))
    }

    setIsAllergySaving(false)

    setTimeout(() => {
      setAllergySaveMessage(null)
    }, 3000)
  }

  // アレルゲンマスタをカテゴリ別に分類
  const specific8 = allergenMasters.filter((a) => a.category === 'specific_8')
  const recommended20 = allergenMasters.filter((a) => a.category === 'recommended_20')
  const pollen = allergenMasters.filter((a) => a.category === 'pollen')

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* プラン（無料/有料） */}
      <PlanSection />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>チェックリスト設定</CardTitle>
              <CardDescription>
                朝と夜のスキンケアルーティンを設定します
              </CardDescription>
            </div>
            <ToggleGroup
              type="single"
              value={category}
              onValueChange={(value) => {
                if (value === 'morning' || value === 'night') {
                  setCategory(value)
                }
              }}
            >
              <ToggleGroupItem value="morning">朝ケア</ToggleGroupItem>
              <ToggleGroupItem value="night">夜ケア</ToggleGroupItem>
            </ToggleGroup>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 選択済み項目（並び替え可能） */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">選択済み項目（表示順）</h3>
            <p className="text-xs text-muted-foreground">
              ドラッグ&ドロップで並び替えができます
            </p>
            {categoryUserItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">項目が選択されていません</p>
            ) : (
              <DndContext
                id='settings-checklist-dnd'
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={categoryUserItems.map((item) => item.master_item_id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {categoryUserItems.map((item, index) => (
                      <SortableItem key={item.master_item_id} item={item} index={index} />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>

          {/* マスタ項目から選択 */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">項目を選択</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {categoryMasters.map((master) => (
                <div key={master.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`master-${master.id}`}
                    checked={selectedMasterIds.has(master.id)}
                    onCheckedChange={(checked) =>
                      handleCheckboxChange(master.id, checked === true)
                    }
                  />
                  <label
                    htmlFor={`master-${master.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {master.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* 保存ボタン */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div>
              {saveMessage && (
                <p className={`text-sm ${saveMessage.includes('エラー') ? 'text-red-500' : 'text-green-500'}`}>
                  {saveMessage}
                </p>
              )}
            </div>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? '保存中...' : '保存'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* アレルギー設定 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            アレルギー設定
          </CardTitle>
          <CardDescription>
            あなたのアレルゲンを設定すると、デイリーログで摂取・影響チェックができます
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 特定原材料8品目 */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">特定原材料8品目</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {specific8.map((allergen) => (
                <div key={allergen.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`allergen-${allergen.id}`}
                    checked={selectedAllergenIds.has(allergen.id)}
                    onCheckedChange={(checked) =>
                      handleAllergenToggle(allergen.id, checked === true)
                    }
                  />
                  <label
                    htmlFor={`allergen-${allergen.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {allergen.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* 特定原材料に準ずるもの20品目 */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">特定原材料に準ずるもの推奨20品目</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {recommended20.map((allergen) => (
                <div key={allergen.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`allergen-${allergen.id}`}
                    checked={selectedAllergenIds.has(allergen.id)}
                    onCheckedChange={(checked) =>
                      handleAllergenToggle(allergen.id, checked === true)
                    }
                  />
                  <label
                    htmlFor={`allergen-${allergen.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {allergen.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* 花粉 */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">花粉</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {pollen.map((allergen) => (
                <div key={allergen.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`allergen-${allergen.id}`}
                    checked={selectedAllergenIds.has(allergen.id)}
                    onCheckedChange={(checked) =>
                      handleAllergenToggle(allergen.id, checked === true)
                    }
                  />
                  <label
                    htmlFor={`allergen-${allergen.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {allergen.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* 保存ボタン */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div>
              {allergySaveMessage && (
                <p className={`text-sm ${allergySaveMessage.includes('エラー') ? 'text-red-500' : 'text-green-500'}`}>
                  {allergySaveMessage}
                </p>
              )}
            </div>
            <Button onClick={handleAllergySave} disabled={isAllergySaving}>
              <Save className="h-4 w-4 mr-2" />
              {isAllergySaving ? '保存中...' : '保存'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* デイリーログ記録項目の説明 */}
      <Card>
        <CardHeader>
          <CardTitle>デイリーログ記録項目</CardTitle>
          <CardDescription>
            毎日の記録で入力できる項目一覧です
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <Sparkles className="w-5 h-5 text-pink-500 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium">肌の状態・症状</h4>
                <p className="text-xs text-muted-foreground">
                  スコア（1〜10）、症状（乾燥・テカリ・ニキビなど）、コメント
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <Scissors className="w-5 h-5 text-sky-500 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium">スキンケア・ヘアケア</h4>
                <p className="text-xs text-muted-foreground">
                  使用したスキンケア・ヘアケアアイテムの記録
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <Droplets className="w-5 h-5 text-blue-500 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium">水分摂取量</h4>
                <p className="text-xs text-muted-foreground">
                  1日の水分摂取量をml単位で記録
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <Moon className="w-5 h-5 text-indigo-500 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium">睡眠</h4>
                <p className="text-xs text-muted-foreground">
                  睡眠時間と質（1〜10スコア）の記録
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <Utensils className="w-5 h-5 text-orange-500 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium">食事記録</h4>
                <p className="text-xs text-muted-foreground">
                  肌に影響する食事内容の簡易記録
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <Heart className="w-5 h-5 text-rose-500 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium">生理周期</h4>
                <p className="text-xs text-muted-foreground">
                  ホルモンバランスと肌状態の相関確認（任意）
                </p>
              </div>
            </div>
            {FEATURES.weatherInput && (
              <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 md:col-span-2">
                <Cloud className="w-5 h-5 text-gray-500 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium">天気・気温・湿度</h4>
                  <p className="text-xs text-muted-foreground">
                    外部環境データの記録（天気、気温℃、湿度%）
                  </p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 md:col-span-2">
              <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium">アレルギーチェック</h4>
                <p className="text-xs text-muted-foreground">
                  設定したアレルゲンの摂取・影響チェック（食事メモ欄の下に表示）
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* テーマカラー設定 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            テーマカラー
          </CardTitle>
          <CardDescription>
            アプリ全体の色味を変更できます
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {THEMES.map((theme) => {
              const isSelected = currentTheme === theme
              return (
                <button
                  key={theme}
                  onClick={() => handleThemeChange(theme)}
                  className={cn(
                    'flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all w-24',
                    isSelected
                      ? 'border-foreground bg-muted/50'
                      : 'border-transparent hover:border-border'
                  )}
                  aria-pressed={isSelected}
                  aria-label={THEME_LABELS[theme]}
                >
                  {/* カラーサークル */}
                  <div className="relative">
                    <div
                      className="w-12 h-12 rounded-full shadow-sm"
                      style={{ background: THEME_COLORS[theme] }}
                    />
                    {isSelected && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Check className="w-5 h-5 text-white drop-shadow" />
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-medium text-center leading-tight">
                    {THEME_LABELS[theme]}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            変更はすぐに反映されます。設定はこのブラウザに保存されます。
          </p>
        </CardContent>
      </Card>

      {/* 退会（アカウント削除） */}
      <ExportSection />

      <DeleteAccountSection />
    </div>
  )
}
