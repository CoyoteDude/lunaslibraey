"use client"

import { NoteDialog } from "@/components/note-dialog"
import { AssignmentDialog } from "@/components/assignment-dialog"
import { ClassDialog } from "@/components/class-dialog"
import { NotebookPen, ListChecks, BookOpen } from "lucide-react"

type ClassOption = { id: number; name: string; defaultTemplate: string }

export function QuickActions({ classes }: { classes: ClassOption[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <NoteDialog
        classes={classes}
        trigger={
          <button className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-all hover:border-primary/50 hover:bg-primary/5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary transition-transform group-hover:scale-105">
              <NotebookPen className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-medium">New note</span>
              <span className="block text-xs text-muted-foreground">
                Start writing
              </span>
            </span>
          </button>
        }
      />
      <AssignmentDialog
        classes={classes}
        trigger={
          <button className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-all hover:border-secondary/50 hover:bg-secondary/5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/15 text-secondary transition-transform group-hover:scale-105">
              <ListChecks className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-medium">New assignment</span>
              <span className="block text-xs text-muted-foreground">
                Track a deadline
              </span>
            </span>
          </button>
        }
      />
      <ClassDialog
        trigger={
          <button className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-all hover:border-accent/50 hover:bg-accent/5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent transition-transform group-hover:scale-105">
              <BookOpen className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-medium">New class</span>
              <span className="block text-xs text-muted-foreground">
                Add a course
              </span>
            </span>
          </button>
        }
      />
    </div>
  )
}
