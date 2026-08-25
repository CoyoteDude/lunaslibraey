import Link from "next/link"
import { colorSwatch, templateLabel } from "@/lib/constants"
import { formatDistanceToNow } from "date-fns"
import { Pin } from "lucide-react"

export type NoteRow = {
  id: number
  title: string
  content: string
  template: string
  color: string
  pinned: boolean
  classId: number | null
  updatedAt: Date | string
}

export function NoteCard({
  note,
  className,
}: {
  note: NoteRow
  className?: string
}) {
  const swatch = colorSwatch(note.color)
  const preview = note.content
    .replace(/[#*_`>-]/g, "")
    .replace(/\n+/g, " ")
    .trim()
    .slice(0, 120)

  return (
    <Link
      href={`/notes/${note.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40"
    >
      <span
        className="absolute inset-x-0 top-0 h-1"
        style={{ backgroundColor: swatch }}
        aria-hidden
      />
      <div className="mb-2 flex items-start justify-between gap-2 pt-1">
        <span
          className="rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-background"
          style={{ backgroundColor: swatch }}
        >
          {templateLabel(note.template)}
        </span>
        {note.pinned && <Pin className="h-3.5 w-3.5 fill-primary text-primary" />}
      </div>
      <h3 className="font-medium leading-snug text-pretty">{note.title}</h3>
      {preview && (
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
          {preview}
        </p>
      )}
      <p className="mt-3 font-mono text-[10px] text-muted-foreground">
        {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
      </p>
    </Link>
  )
}
