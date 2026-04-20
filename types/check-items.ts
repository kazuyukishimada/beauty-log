export interface CheckItemMaster {
  id: string
  label: string
  category: 'morning' | 'night'
  sort_order: number
}

export interface UserCheckItem {
  id: string
  master_item_id: string
  label: string
  category: 'morning' | 'night'
  sort_order: number
}
