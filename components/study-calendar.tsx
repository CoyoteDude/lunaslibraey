"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns"
import { colorSwatch } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

type CalItem = {
  id: number
  title: string
  dueDate: string
  classColor?: string
  status: string
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export function StudyCalendar({ items }: { items: CalItem[] }) {
  const [cursor, setCursor] = useState(new Date())
  const [selected, setSelected] = useState<Date>(new Date())

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor))
    const end = endOfWeek(endOfMonth(cursor))
    return eachDayOfInterval({ start, end })
  }, [cursor])

  const byDay = useMemo(() => {
    const map = new Map<string, CalItem[]>()
    for (const it of items) {
      const key = format(new Date(it.dueDate), "yyyy-MM-dd")
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(it)
    }
    return map
  }, [items])

  const selectedItems = byDay.get(format(selected, "yyyy-MM-dd")) ?? []

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="rounded-3xl border border-border bg-card p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl tracking-wide">
            {format(cursor, "MMMM yyyy")}
          </h2>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCursor((c) => subMonths(c, 1))}
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setCursor(new Date())
                setSelected(new Date())
              }}
            >
              Today
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCursor((c) => addMonths(c, 1))}
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {WEEKDAYS.map((d) => (
            <div
              key={d}
              className="pb-2 text-center font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
            >
              {d}
            </div>
          ))}
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd")
            const dayItems = byDay.get(key) ?? []
            const inMonth = isSameMonth(day, cursor)
            const isSel = isSameDay(day, selected)
            return (
              <button
                key={key}
                onClick={() => setSelected(day)}
                className={cn(
                  "flex min-h-14 flex-col items-center gap-1 rounded-xl p-1.5 text-sm transition-colors sm:min-h-16",
                  !inMonth && "opacity-30",
                  isSel
                    ? "bg-primary/15 ring-1 ring-primary"
                    : "hover:bg-muted",
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs",
                    isToday(day) && "bg-primary font-semibold text-primary-foreground",
                  )}
                >
                  {format(day, "d")}
                </span>
                <span className="flex flex-wrap justify-center gap-0.5">
                  {dayItems.slice(0, 3).map((it) => (
                    <span
                      key={it.id}
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        it.status === "done" && "opacity-40",
                      )}
                      style={{
                        backgroundColor: it.classColor
                          ? colorSwatch(it.classColor)
                          : "oklch(0.8 0.11 350)",
                      }}
                    />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-card p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-secondary">
          {format(selected, "EEEE")}
        </p>
        <h3 className="mt-1 font-display text-2xl tracking-wide">
          {format(selected, "MMMM d")}
        </h3>

        <div className="mt-4 flex flex-col gap-2">
          {selectedItems.length === 0 ? (
            <p className="text-sm text-muted-foreground text-pretty">
              Nothing due this day. A rare moment of peace.
            </p>
          ) : (
            selectedItems.map((it) => (
              <Link
                key={it.id}
                href="/assignments"
                className="flex items-center gap-2.5 rounded-xl border border-border p-3 transition-colors hover:border-primary/40"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: it.classColor
                      ? colorSwatch(it.classColor)
                      : "oklch(0.8 0.11 350)",
                  }}
                />
                <span
                  className={cn(
                    "text-sm",
                    it.status === "done" && "text-muted-foreground line-through",
                  )}
                >
                  {it.title}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
