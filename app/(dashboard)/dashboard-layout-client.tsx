'use client'

import { useState } from 'react'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Sidebar from '@/components/sidebar'

export default function DashboardLayoutClient({
  children,
  userEmail,
}: {
  children: React.ReactNode
  userEmail: string | null
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} userEmail={userEmail} />

      {/* メインコンテンツ */}
      <div className="flex flex-1 flex-col md:ml-64">
        {/* ヘッダー（スマホ用ハンバーガーメニュー） */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </header>

        {/* コンテンツエリア */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
