import Link from "next/link"
import { notFound } from "next/navigation"
import { getNote } from "@/app/actions/notes"
import { getClass } from "@/app/actions/classes"
import { NoteEditor } from "@/components/note-editor"
import { ArrowLeft } from "lucide-react"

export default async function NotePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const note = await getNote(Number(id))
  if (!note) notFound()

  const cls = note.classId ? await getClass(note.classId) : null

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-8 sm:py-8">
      <Link
        href={cls ? `/classes/${cls.id}` : "/notes"}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {cls ? cls.name : "All notes"}
      </Link>
      <NoteEditor note={note} />
    </div>
  )
}
