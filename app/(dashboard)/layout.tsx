import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayoutClient from './dashboard-layout-client'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Middlewareで保護されているため、このチェックは念のため
  if (!user) {
    redirect('/login')
  }

  return (
    <DashboardLayoutClient userEmail={user.email ?? null}>
      {children}
    </DashboardLayoutClient>
  )
}
