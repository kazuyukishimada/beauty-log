'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { AlertTriangle } from 'lucide-react'

interface AllergenItem {
  allergen_id: string
  name: string
}

interface AllergySectionProps {
  userAllergens: AllergenItem[]
  checkedAllergenIds: string[]
  onAllergenToggle: (allergenId: string) => void
}

export function AllergySection({
  userAllergens,
  checkedAllergenIds,
  onAllergenToggle,
}: AllergySectionProps) {
  if (userAllergens.length === 0) {
    return null
  }

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-1.5">
        <AlertTriangle className="w-4 h-4 text-amber-500" />
        アレルギーチェック
      </Label>
      <p className="text-xs text-muted-foreground">
        摂取または影響があったと思われるものにチェック
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {userAllergens.map((allergen) => (
          <div key={allergen.allergen_id} className="flex items-center space-x-2">
            <Checkbox
              id={`allergy-check-${allergen.allergen_id}`}
              checked={checkedAllergenIds.includes(allergen.allergen_id)}
              onCheckedChange={() => onAllergenToggle(allergen.allergen_id)}
            />
            <label
              htmlFor={`allergy-check-${allergen.allergen_id}`}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {allergen.name}
            </label>
          </div>
        ))}
      </div>
    </div>
  )
}
