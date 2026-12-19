"use client"

import * as React from "react"
import { DayPicker, useDayPicker } from "react-day-picker"
import { ja } from "react-day-picker/locale"
import type { MonthCaptionProps, NavProps } from "react-day-picker"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

// ─── 年月ピッカー用コンテキスト ─────────────────────────────
// コンポーネントを Calendar 関数の外に定義するため、state は Context で共有する

interface PickerContextValue {
  pickerOpen: boolean
  setPickerOpen: React.Dispatch<React.SetStateAction<boolean>>
  pickerYear: number
  setPickerYear: React.Dispatch<React.SetStateAction<number>>
}

const PickerContext = React.createContext<PickerContextValue | null>(null)

// ─── カスタム MonthCaption ───────────────────────────────────
// 先月・次月ボタンを caption 内に並べ、年月ラベルをクリックでピッカーを開く

function CustomMonthCaption({ calendarMonth }: MonthCaptionProps) {
  const ctx = React.useContext(PickerContext)
  const { goToMonth, previousMonth, nextMonth } = useDayPicker()

  if (!ctx) return <></>

  const { pickerOpen, setPickerOpen, pickerYear, setPickerYear } = ctx
  const currentDate = calendarMonth.date

  const handleLabelClick = () => {
    setPickerYear(currentDate.getFullYear())
    setPickerOpen((prev) => !prev)
  }

  const handleMonthSelect = (monthIndex: number) => {
    goToMonth(new Date(pickerYear, monthIndex, 1))
    setPickerOpen(false)
  }

  const MONTH_LABELS = [
    "1月", "2月", "3月", "4月", "5月", "6月",
    "7月", "8月", "9月", "10月", "11月", "12月",
  ]

  return (
    <div className="relative">
      {/* ヘッダー行: 中央に [先月] [年月ラベル ▾] [次月] をまとめて配置 */}
      <div className="flex items-center justify-center gap-1 px-1 py-1">
        <button
          type="button"
          onClick={() => previousMonth && goToMonth(previousMonth)}
          disabled={!previousMonth}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-8 px-3 text-xs font-medium disabled:opacity-30 shrink-0"
          )}
        >
          先月
        </button>

        <button
          type="button"
          onClick={handleLabelClick}
          className="flex items-center gap-1 rounded-md px-3 py-1 text-sm font-semibold
                     hover:bg-muted transition-colors"
        >
          {currentDate.toLocaleDateString("ja-JP", {
            year: "numeric",
            month: "long",
          })}
          <span className="text-[10px] text-muted-foreground leading-none">
            {pickerOpen ? "▲" : "▼"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => nextMonth && goToMonth(nextMonth)}
          disabled={!nextMonth}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-8 px-3 text-xs font-medium disabled:opacity-30 shrink-0"
          )}
        >
          次月
        </button>
      </div>

      {/* 年月ピッカー ドロップダウン */}
      {pickerOpen && (
        <>
          {/* 背景クリックで閉じる */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setPickerOpen(false)}
          />

          <div className="absolute left-1/2 -translate-x-1/2 top-full z-50 mt-1 w-48 rounded-xl border
                          bg-background shadow-lg p-3 space-y-2">
            {/* 年ナビゲーション */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setPickerYear((y) => y - 1)}
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "h-8 w-8 p-0"
                )}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-bold">{pickerYear}年</span>
              <button
                type="button"
                onClick={() => setPickerYear((y) => y + 1)}
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "h-8 w-8 p-0"
                )}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* 月グリッド (4列×3行) */}
            <div className="grid grid-cols-4 gap-1">
              {MONTH_LABELS.map((label, i) => {
                const isSelected =
                  pickerYear === currentDate.getFullYear() &&
                  i === currentDate.getMonth()

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleMonthSelect(i)}
                    className={cn(
                      "h-9 rounded-md text-xs font-medium transition-colors",
                      isSelected
                        ? "bg-pink-500 text-white hover:bg-pink-600"
                        : "hover:bg-muted text-foreground"
                    )}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ─── カスタム Nav ────────────────────────────────────────────
// MonthCaption でナビゲーションを完結させるため、デフォルトの Nav は非表示にする

function CustomNav(_props: NavProps) {
  return <></>
}

// ─── Calendar ───────────────────────────────────────────────

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  modifiers,
  modifiersClassNames,
  ...props
}: CalendarProps) {
  const [pickerOpen, setPickerOpen] = React.useState(false)
  const [pickerYear, setPickerYear] = React.useState(new Date().getFullYear())

  return (
    <PickerContext.Provider
      value={{ pickerOpen, setPickerOpen, pickerYear, setPickerYear }}
    >
      <DayPicker
        showOutsideDays={showOutsideDays}
        locale={ja}
        className={cn("p-3 w-full", className)}
        classNames={{
          months:
            "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0 w-full",
          month: "space-y-2 text-center w-full",
          month_caption: "w-full",
          caption_label: "text-sm font-medium",
          month_grid: "w-full border-collapse space-y-1",
          weekdays: "flex bg-gray-200",
          weekday: cn(
            "text-muted-foreground rounded-md flex-1 font-normal text-[0.8rem]"
          ),
          week: "flex w-full mt-2",
          day: "flex-1 text-center text-sm p-0 relative [&:has([aria-selected].range_end)]:rounded-r-md [&:has([aria-selected].outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
          day_button: cn(
            buttonVariants({ variant: "ghost" }),
            "h-10 w-full p-0 font-normal aria-selected:opacity-100"
          ),
          range_end: "range-end",
          selected:
            "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
          today: "bg-orange-100 text-orange-900 rounded-md",
          outside:
            "text-muted-foreground opacity-50 aria-selected:bg-accent/50 aria-selected:text-muted-foreground aria-selected:opacity-30",
          disabled: "text-muted-foreground opacity-50",
          range_middle:
            "aria-selected:bg-accent aria-selected:text-accent-foreground",
          hidden: "invisible",
          ...classNames,
        }}
        components={{
          MonthCaption: CustomMonthCaption,
          Nav: CustomNav,
        }}
        modifiers={{
          saturday: (date) => date.getDay() === 6,
          sunday: (date) => date.getDay() === 0,
          ...modifiers,
        }}
        modifiersClassNames={{
          saturday: "text-blue-600",
          sunday: "text-red-600",
          ...modifiersClassNames,
        }}
        {...props}
      />
    </PickerContext.Provider>
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
