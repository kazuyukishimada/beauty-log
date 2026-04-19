"use client"

import * as React from "react"
import { DayPicker } from "react-day-picker"
import { ja } from "react-day-picker/locale"
import type { PreviousMonthButtonProps, NextMonthButtonProps } from "react-day-picker"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function CustomPreviousMonthButton({ className, ...props }: PreviousMonthButtonProps) {
  return (
    <button
      {...props}
      className={cn(
        buttonVariants({ variant: "outline" }),
        "h-8 px-3 text-xs font-medium",
        "disabled:opacity-30",
        className,
      )}
    >
      先月
    </button>
  )
}

function CustomNextMonthButton({ className, ...props }: NextMonthButtonProps) {
  return (
    <button
      {...props}
      className={cn(
        buttonVariants({ variant: "outline" }),
        "h-8 px-3 text-xs font-medium",
        "disabled:opacity-30",
        className,
      )}
    >
      次月
    </button>
  )
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  modifiers,
  modifiersClassNames,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      locale={ja}
      formatters={{
        formatCaption: (month) =>
          month.toLocaleDateString("ja-JP", { year: "numeric", month: "long" }),
      }}
      className={cn("p-3 w-full", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0 w-full",
        month: "space-y-4 text-center w-full",
        month_caption: "flex justify-between items-center px-2 py-2",
        caption_label: "text-sm font-medium",
        month_grid: "w-full border-collapse space-y-1",
        weekdays: "flex bg-gray-200",
        weekday: cn(
          "text-muted-foreground rounded-md flex-1 font-normal text-[0.8rem]",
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
        PreviousMonthButton: CustomPreviousMonthButton,
        NextMonthButton: CustomNextMonthButton,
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
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
