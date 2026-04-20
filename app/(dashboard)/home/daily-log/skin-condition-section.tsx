'use client'

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  FACE_ITEM_OPTIONS,
  HAIR_ITEM_OPTIONS,
  SKIN_CONDITION_OPTIONS,
} from '@/lib/constants'

interface SkinConditionSectionProps {
  faceConditionScore: string
  setFaceConditionScore: (value: string) => void
  hairConditionScore: string
  setHairConditionScore: (value: string) => void
  selectedFaceItems: string[]
  onFaceItemToggle: (item: string) => void
  selectedHairItems: string[]
  onHairItemToggle: (item: string) => void
  selectedSkinConditions: string[]
  onSkinConditionToggle: (item: string) => void
  skinComment: string
  setSkinComment: (value: string) => void
}

export function SkinConditionSection({
  faceConditionScore,
  setFaceConditionScore,
  hairConditionScore,
  setHairConditionScore,
  selectedFaceItems,
  onFaceItemToggle,
  selectedHairItems,
  onHairItemToggle,
  selectedSkinConditions,
  onSkinConditionToggle,
  skinComment,
  setSkinComment,
}: SkinConditionSectionProps) {
  return (
    <>
      <div className="space-y-2">
        <Label>肌の状態</Label>
        <ToggleGroup
          type="single"
          value={faceConditionScore}
          onValueChange={(value) => setFaceConditionScore(value || '')}
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
            <ToggleGroupItem key={score} value={score.toString()} className="text-xs px-2 h-8">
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
              onClick={() => onSkinConditionToggle(item)}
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
              onClick={() => onFaceItemToggle(item)}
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
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
            <ToggleGroupItem key={score} value={score.toString()} className="text-xs px-2 h-8">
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
              onClick={() => onHairItemToggle(item)}
            >
              {item}
            </Badge>
          ))}
        </div>
      </div>
    </>
  )
}
