import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getCheckItemMasters, getUserCheckItems } from '@/app/actions/check-items'
import { getAllergenMasters, getUserAllergens } from '@/app/actions/allergen'
import SettingsClient from './settings-client'

export default async function SettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Middlewareで保護されているため、このチェックは念のため
  if (!user) {
    redirect('/login')
  }

  // マスタ項目とユーザー選択項目を取得
  const [masters, userItems, allergenMasters, userAllergens] = await Promise.all([
    getCheckItemMasters(),
    getUserCheckItems(),
    getAllergenMasters(),
    getUserAllergens(),
  ])

  return (
    <SettingsClient
      initialMasters={masters}
      initialUserItems={userItems}
      initialAllergenMasters={allergenMasters}
      initialUserAllergens={userAllergens}
    />
  )
}
