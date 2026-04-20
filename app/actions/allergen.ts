'use server'

import { getCurrentUser } from '@/lib/repositories/auth'
import {
  getAllergenMasters as apiGetAllergenMasters,
  getUserAllergens as apiGetUserAllergens,
  saveUserAllergens as apiSaveUserAllergens,
} from '@/lib/repositories/allergen'

export async function getAllergenMasters() {
  return apiGetAllergenMasters()
}

export async function getUserAllergens() {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  return apiGetUserAllergens(user.id)
}

export async function saveUserAllergens(allergenIds: string[]) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  return apiSaveUserAllergens(user.id, allergenIds)
}
