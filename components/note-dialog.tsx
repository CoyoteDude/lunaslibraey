"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createNote } from "@/app/actions/notes"
import { NOTE_COLORS, NOTE_TEMPLATES, templateStarter } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type ClassOption = { id: number; name: string; defaultTemplate: string }

export function NoteDialog({
  trigger,
  classes,
  defaultClassId,
  defaultTemplate,
}: {
  trigger: React.ReactNode
  classes: ClassOption[]
  defaultClassId?: number
  defaultTemplate?: string
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState("")
  const [classId, setClassId] = useState<string>(
    defaultClassId ? String(defaultClassId) : "none",
  )
  const [template, setTemplate] = useState(defaultTemplate ?? "lecture")
  const [color, setColor] = useState("pink")

  function handleClassChange(value: string) {
    setClassId(value)
    const cls = classes.find((c) => String(c.id) === value)
    if (cls) setTemplate(cls.defaultTemplate)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    try {
      const note = await createNote({
        title: title.trim(),
        classId: classId === "none" ? null : Number(classId),
        template,
        color,
        content: templateStarter(template),
      })
      toast.success("Note created")
      setOpen(false)
      router.push(`/notes/${note.id}`)
    } catch {
      toast.error("Couldn't create that note")
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger as React.ReactElement} />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl tracking-wide">
            New note
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="note-title">Title</Label>
            <Input
              id="note-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Chapter 4 — Thermodynamics"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label>Class</Label>
              <Select value={classId} onValueChange={(v) => handleClassChange(v ?? "none")}>
                <SelectTrigger>
                  <SelectValue placeholder="No class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No class</SelectItem>
                  {classes.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Template</Label>
              <Select value={template} onValueChange={(v) => setTemplate(v ?? "lecture")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {NOTE_TEMPLATES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {NOTE_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  aria-label={c.label}
                  className={cn(
                    "h-9 w-9 rounded-full ring-2 ring-offset-2 ring-offset-background transition-all",
                    color === c.value
                      ? "ring-foreground scale-110"
                      : "ring-transparent hover:scale-105",
                  )}
                  style={{ backgroundColor: c.swatch }}
                />
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create & open"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
