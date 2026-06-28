export type UserRole = 'user' | 'staff' | 'org_admin' | 'admin'

export type UserPlan = 'free' | 'premium'

export interface Profile {
  id: string
  name: string | null
  role: UserRole
  plan: UserPlan
  plan_updated_at: string
  created_at: string
  updated_at: string
}
