"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  toggleAssignmentStatus,
  deleteAssignment,
} from "@/app/actions/assignments"
import { colorSwatch } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Trash2, Clock } from "lucide-react"
import { formatDistanceToNow, isPast, format } from "date-fns"
import { toast } from "sonner"

export type AssignmentRow = {
  id: number
  title: string
  description: string | null
  dueDate: Date | string | null
  priority: string
  status: string
  classId: number | null
}

const PRIORITY_STYLES: Record<string, string> = {
  high: "border-destructive/40 text-destructive",
  medium: "border-secondary/40 text-secondary",
  low: "border-muted-foreground/30 text-muted-foreground",
}

export function AssignmentItem({
  assignment,
  className,
  classColor,
}: {
  assignment: AssignmentRow
  className?: string
  classColor?: string
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const done = assignment.status === "done"
  const due = assignment.dueDate ? new Date(assignment.dueDate) : null
  const overdue = due && !done && isPast(due)

  async function toggle() {
    setPending(true)
    try {
      await toggleAssignmentStatus(assignment.id, done ? "todo" : "done")
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  async function remove() {
    await deleteAssignment(assignment.id)
    toast.success("Assignment deleted")
    router.refresh()
  }

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/30",
        done && "opacity-60",
        className,
      )}
    >
      {classColor && (
        <span
          className="mt-1 h-full min-h-8 w-1 shrink-0 rounded-full"
          style={{ backgroundColor: colorSwatch(classColor) }}
          aria-hidden
        />
      )}
      <Checkbox
        checked={done}
        onCheckedChange={toggle}
        disabled={pending}
        className="mt-1"
        aria-label={done ? "Mark as not done" : "Mark as done"}
      />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "font-medium leading-snug text-pretty",
            done && "line-through",
          )}
        >
          {assignment.title}
        </p>
        {assignment.description && (
          <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
            {assignment.description}
          </p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className={cn("capitalize", PRIORITY_STYLES[assignment.priority])}
          >
            {assignment.priority}
          </Badge>
          {due && (
            <span
              className={cn(
                "flex items-center gap-1 font-mono text-xs",
                overdue ? "text-destructive" : "text-muted-foreground",
              )}
            >
              <Clock className="h-3 w-3" />
              {overdue
                ? `overdue · ${format(due, "MMM d")}`
                : `${format(due, "MMM d, h:mma")} · ${formatDistanceToNow(due, { addSuffix: true })}`}
            </span>
          )}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={remove}
        aria-label="Delete assignment"
        className="h-8 w-8 shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  )
}
