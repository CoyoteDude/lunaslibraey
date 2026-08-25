"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClass, updateClass } from "@/app/actions/classes"
import { CLASS_COLORS, NOTE_TEMPLATES } from "@/lib/constants"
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

type ClassData = {
  id: number
  name: string
  code: string | null
  instructor: string | null
  location: string | null
  schedule: string | null
  color: string
  defaultTemplate: string
}

export function ClassDialog({
  trigger,
  classData,
}: {
  trigger: React.ReactNode
  classData?: ClassData
}) {
  const router = useRouter()
  const isEdit = !!classData
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [color, setColor] = useState(classData?.color ?? "pink")
  const [template, setTemplate] = useState(classData?.defaultTemplate ?? "cornell")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const name = String(form.get("name") || "").trim()
    if (!name) return

    setLoading(true)
    try {
      const payload = {
        name,
        code: String(form.get("code") || ""),
        instructor: String(form.get("instructor") || ""),
        location: String(form.get("location") || ""),
        schedule: String(form.get("schedule") || ""),
        color,
        defaultTemplate: template,
      }
      if (isEdit) {
        await updateClass(classData.id, payload)
        toast.success("Class updated")
      } else {
        await createClass(payload)
        toast.success(`${name} added to your classes`)
      }
      setOpen(false)
      router.refresh()
    } catch {
      toast.error(isEdit ? "Couldn't update that class" : "Couldn't create that class")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger as React.ReactElement} />
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl tracking-wide">
            {isEdit ? "Edit class" : "New class"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Class name</Label>
            <Input
              id="name"
              name="name"
              placeholder="Organic Chemistry"
              defaultValue={classData?.name ?? ""}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="code">Course code</Label>
              <Input
                id="code"
                name="code"
                placeholder="CHEM 210"
                defaultValue={classData?.code ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="instructor">Instructor</Label>
              <Input
                id="instructor"
                name="instructor"
                placeholder="Dr. Vega"
                defaultValue={classData?.instructor ?? ""}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                name="location"
                placeholder="Sci Hall 3B"
                defaultValue={classData?.location ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="schedule">Schedule</Label>
              <Input
                id="schedule"
                name="schedule"
                placeholder="MWF 10:00"
                defaultValue={classData?.schedule ?? ""}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Default note template</Label>
            <Select value={template} onValueChange={(v) => setTemplate(v ?? "cornell")}>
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

          <div className="flex flex-col gap-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {CLASS_COLORS.map((c) => (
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
              {loading ? "Creating..." : "Create class"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
