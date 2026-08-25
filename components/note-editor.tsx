"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { updateNote, deleteNote } from "@/app/actions/notes"
import { Markdown } from "@/components/markdown"
import { NOTE_COLORS, NOTE_TEMPLATES, templateLabel } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Pin, Trash2, MoreVertical, Check, Loader2 } from "lucide-react"
import { toast } from "sonner"

type Note = {
  id: number
  title: string
  content: string
  template: string
  color: string
  pinned: boolean
  classId: number | null
}

export function NoteEditor({
  note,
  className: klass,
}: {
  note: Note
  className?: string
}) {
  const router = useRouter()
  const [title, setTitle] = useState(note.title)
  const [content, setContent] = useState(note.content)
  const [color, setColor] = useState(note.color)
  const [template, setTemplate] = useState(note.template)
  const [pinned, setPinned] = useState(note.pinned)
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle")

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dirty = useRef(false)

  const save = useCallback(
    async (patch: Partial<Note>) => {
      setStatus("saving")
      try {
        await updateNote(note.id, patch)
        setStatus("saved")
        setTimeout(() => setStatus("idle"), 1500)
      } catch {
        setStatus("idle")
        toast.error("Couldn't save changes")
      }
    },
    [note.id],
  )

  // Debounced auto-save for title/content edits.
  useEffect(() => {
    if (!dirty.current) return
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      save({ title, content })
    }, 800)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [title, content, save])

  function onEdit(setter: (v: string) => void) {
    return (v: string) => {
      dirty.current = true
      setter(v)
    }
  }

  async function handleColor(value: string) {
    setColor(value)
    await save({ color: value })
  }

  async function handleTemplate(value: string) {
    setTemplate(value)
    await save({ template: value })
  }

  async function handlePin() {
    const next = !pinned
    setPinned(next)
    await save({ pinned: next })
    toast.success(next ? "Note pinned" : "Note unpinned")
  }

  async function handleDelete() {
    await deleteNote(note.id)
    toast.success("Note deleted")
    router.push("/notes")
  }

  const activeColor = NOTE_COLORS.find((c) => c.value === color) ?? NOTE_COLORS[0]

  return (
    <div className={cn("flex flex-col", klass)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
        <span
          className="rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-background"
          style={{ backgroundColor: activeColor.swatch }}
        >
          {templateLabel(template)}
        </span>

        <div className="ml-auto flex items-center gap-2">
          <span className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            {status === "saving" && (
              <>
                <Loader2 className="h-3 w-3 animate-spin" /> saving
              </>
            )}
            {status === "saved" && (
              <>
                <Check className="h-3 w-3 text-primary" /> saved
              </>
            )}
          </span>

          <div className="flex items-center gap-1.5">
            {NOTE_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => handleColor(c.value)}
                aria-label={`Color ${c.label}`}
                className={cn(
                  "h-6 w-6 rounded-full ring-2 ring-offset-2 ring-offset-background transition-all",
                  color === c.value
                    ? "ring-foreground scale-110"
                    : "ring-transparent hover:scale-105",
                )}
                style={{ backgroundColor: c.swatch }}
              />
            ))}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={handlePin}
            aria-label={pinned ? "Unpin note" : "Pin note"}
            className="h-8 w-8"
          >
            <Pin
              className={cn(
                "h-4 w-4",
                pinned ? "fill-primary text-primary" : "text-muted-foreground",
              )}
            />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="h-4 w-4" /> Delete note
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Title + template */}
      <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
        <Input
          value={title}
          onChange={(e) => onEdit(setTitle)(e.target.value)}
          placeholder="Untitled note"
          className="border-0 bg-transparent px-0 font-display text-3xl tracking-wide shadow-none focus-visible:ring-0 md:text-4xl"
          style={{ height: "auto" }}
        />
        <Select value={template} onValueChange={(v) => handleTemplate(v ?? template)}>
          <SelectTrigger className="w-full sm:w-48">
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

      {/* Editor */}
      <Tabs defaultValue="write" className="flex-1">
        <TabsList>
          <TabsTrigger value="write">Write</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>
        <TabsContent value="write" className="mt-4">
          <div
            className="rounded-2xl border-l-4 bg-card"
            style={{ borderColor: activeColor.swatch }}
          >
            <textarea
              value={content}
              onChange={(e) => onEdit(setContent)(e.target.value)}
              placeholder="Start writing in markdown... use # for headings, - for lists, **bold**, and more."
              spellCheck
              className="min-h-[55dvh] w-full resize-none rounded-2xl bg-transparent p-5 font-mono text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <p className="mt-2 font-mono text-[10px] text-muted-foreground">
            Markdown supported · autosaves as you type
          </p>
        </TabsContent>
        <TabsContent value="preview" className="mt-4">
          <div
            className="min-h-[55dvh] rounded-2xl border-l-4 bg-card p-5"
            style={{ borderColor: activeColor.swatch }}
          >
            <Markdown content={content} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
