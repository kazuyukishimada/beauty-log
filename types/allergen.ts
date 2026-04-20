export interface Allergen {
  id: string
  name: string
  category: 'specific_8' | 'recommended_20' | 'pollen'
  sort_order: number
}

export interface UserAllergen {
  id: string
  allergen_id: string
  name: string
  category: 'specific_8' | 'recommended_20' | 'pollen'
}
