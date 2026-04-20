'use client'

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Droplets,
  Moon,
  Utensils,
  Heart,
} from 'lucide-react'

interface LifestyleSectionProps {
  waterIntakeMl: string
  setWaterIntakeMl: (value: string) => void
  sleepHours: string
  setSleepHours: (value: string) => void
  sleepQuality: string
  setSleepQuality: (value: string) => void
  dietMemo: string
  setDietMemo: (value: string) => void
  menstrualDay: string
  setMenstrualDay: (value: string) => void
}

export function LifestyleSection({
  waterIntakeMl,
  setWaterIntakeMl,
  sleepHours,
  setSleepHours,
  sleepQuality,
  setSleepQuality,
  dietMemo,
  setDietMemo,
  menstrualDay,
  setMenstrualDay,
}: LifestyleSectionProps) {
  return (
    <>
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
        <div className="space-y-3">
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
              className="flex-wrap justify-start"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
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
    </>
  )
}
