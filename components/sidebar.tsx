'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Settings, X, LineChart, Scissors, Wallet } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()

  const navItems = [
    {
      title: 'Home',
      href: '/home',
      icon: Home,
    },
    {
      title: '美容施術履歴',
      href: '/beauty-treatments',
      icon: Scissors,
    },
    {
      title: '美容代記録',
      href: '/beauty-expenses',
      icon: Wallet,
    },
    {
      title: 'Report',
      href: '/report',
      icon: LineChart,
    },
    {
      title: 'Settings',
      href: '/settings',
      icon: Settings,
    },
  ]

  return (
    <>
      {/* オーバーレイ（スマホ用） */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* サイドバー */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-full w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 md:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        )}
      >
        <div className="flex h-full flex-col">
          {/* ヘッダー */}
          <div className="flex items-center justify-between border-b border-sidebar-border p-4">
            <h2 className="text-lg font-semibold text-sidebar-foreground">
              Beauty Log
            </h2>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* ナビゲーション */}
          <nav className="flex-1 space-y-1 p-4">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    // スマホではリンククリック時にサイドバーを閉じる
                    if (window.innerWidth < 768) {
                      onClose()
                    }
                  }}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.title}
                </Link>
              )
            })}
          </nav>
        </div>
      </aside>
    </>
  )
}
