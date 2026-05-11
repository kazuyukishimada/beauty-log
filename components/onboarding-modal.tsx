'use client'

import { useState, useEffect } from 'react'
import { Settings, CheckSquare, BarChart2, Sparkles, ChevronRight, ChevronLeft, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const ONBOARDING_KEY = 'beauty_log_onboarding_done'

const steps = [
  {
    icon: Sparkles,
    title: 'Beauty Log へようこそ！',
    description:
      '毎日のスキンケアを記録して、あなたの肌の状態を可視化するアプリです。まずは使い方を確認しましょう。',
    stepLabel: null,
    href: null,
    linkLabel: null,
  },
  {
    icon: Settings,
    title: '① チェックリストを設定する',
    description:
      '設定画面で朝・夜のスキンケアルーティンを選択しましょう。毎日チェックする項目を自分用にカスタマイズできます。',
    stepLabel: 'Step 1',
    href: '/settings',
    linkLabel: '設定画面へ →',
  },
  {
    icon: CheckSquare,
    title: '② 毎日チェックを記録する',
    description:
      'ホーム画面でその日のスキンケア達成状況・肌スコア・生活習慣を記録します。続けることで肌の変化が見えてきます。',
    stepLabel: 'Step 2',
    href: null,
    linkLabel: null,
  },
  {
    icon: BarChart2,
    title: '③ レポートで振り返る',
    description:
      'レポート画面では肌スコアの推移グラフや達成率を確認できます。記録を続けて自分の肌コンディションを把握しましょう。',
    stepLabel: 'Step 3',
    href: '/report',
    linkLabel: 'レポートを見る →',
  },
]

export default function OnboardingModal() {
  const [open, setOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const done = localStorage.getItem(ONBOARDING_KEY)
    if (!done) {
      setOpen(true)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleComplete()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const handleComplete = () => {
    localStorage.setItem(ONBOARDING_KEY, 'true')
    setOpen(false)
  }

  if (!open) return null

  const step = steps[currentStep]
  const Icon = step.icon
  const isFirst = currentStep === 0
  const isLast = currentStep === steps.length - 1

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* オーバーレイ */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={handleComplete}
      />

      {/* モーダル */}
      <div
        className="relative z-10 w-full max-w-md bg-background rounded-2xl shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        {/* 閉じるボタン */}
        <button
          onClick={handleComplete}
          className="absolute top-3 right-3 z-20 p-1 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          aria-label="閉じる"
        >
          <X className="h-4 w-4 text-white" />
        </button>

        {/* カラーヘッダー */}
        <div className="bg-gradient-to-br from-pink-400 to-rose-500 px-8 pt-8 pb-6 flex flex-col items-center gap-3">
          <div className="rounded-full p-4 bg-white/20">
            <Icon className="h-8 w-8 text-white" />
          </div>
          {step.stepLabel && (
            <span className="text-xs font-semibold text-white/70 tracking-widest uppercase">
              {step.stepLabel}
            </span>
          )}
          <h2 id="onboarding-title" className="text-xl font-bold text-white text-center leading-snug">
            {step.title}
          </h2>
        </div>

        {/* 本文 */}
        <div className="px-6 py-5 space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed text-center">
            {step.description}
          </p>

          {step.href && step.linkLabel && (
            <div className="flex justify-center">
              <Link
                href={step.href}
                className="text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                onClick={handleComplete}
              >
                {step.linkLabel}
              </Link>
            </div>
          )}

          {/* ステップドット */}
          <div className="flex justify-center gap-2 pt-1">
            {steps.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentStep(i)}
                className={`h-2 rounded-full transition-all ${
                  i === currentStep ? 'w-6 bg-primary' : 'w-2 bg-muted-foreground/30'
                }`}
                aria-label={`ステップ ${i + 1}`}
                aria-current={i === currentStep ? 'step' : undefined}
              />
            ))}
          </div>
        </div>

        {/* ボタン */}
        <div className="flex items-center justify-between px-6 pb-6 gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={isFirst ? handleComplete : () => setCurrentStep((s) => s - 1)}
            className="text-muted-foreground"
          >
            {isFirst ? (
              'スキップ'
            ) : (
              <><ChevronLeft className="h-4 w-4 mr-1" />戻る</>
            )}
          </Button>

          {isLast ? (
            <Button onClick={handleComplete} className="gap-1">
              始める <Sparkles className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={() => setCurrentStep((s) => s + 1)} className="gap-1">
              次へ <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
