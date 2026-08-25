import Link from "next/link"
import { notFound } from "next/navigation"
import { getClass } from "@/app/actions/classes"
import { getNotesForClass } from "@/app/actions/notes"
import { getAssignmentsForClass } from "@/app/actions/assignments"
import { getFilesForClass } from "@/app/actions/files"
import { getClasses } from "@/app/actions/classes"
import { NoteDialog } from "@/components/note-dialog"
import { AssignmentDialog } from "@/components/assignment-dialog"
import { AssignmentItem } from "@/components/assignment-item"
import { NoteCard } from "@/components/note-card"
import { FileManager, type FileRow } from "@/components/file-manager"
import { ClassDialog } from "@/components/class-dialog"
import { colorSwatch, templateLabel } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import {
  Plus,
  ArrowLeft,
  BookOpen,
  StickyNote,
  ClipboardList,
  MapPin,
  Clock,
  User,
  Settings2,
  LayoutTemplate,
} from "lucide-react"

export default async function ClassPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const classId = Number(id)
  if (Number.isNaN(classId)) notFound()

  const cls = await getClass(classId)
  if (!cls) notFound()

  const [notes, assignments, files, allClasses] = await Promise.all([
    getNotesForClass(classId),
    getAssignmentsForClass(classId),
    getFilesForClass(classId),
    getClasses(),
  ])

  const classOptions = allClasses.map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    defaultTemplate: c.defaultTemplate,
  }))
  const open = assignments.filter((a) => a.status !== "done")
  const done = assignments.filter((a) => a.status === "done")
  const swatch = colorSwatch(cls.color)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
      <Link
        href="/classes"
        className="mb-6 inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All classes
      </Link>

      {/* Class header */}
      <header className="relative mb-8 overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-30 blur-3xl"
          style={{ backgroundColor: swatch }}
          aria-hidden
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
              style={{ backgroundColor: swatch }}
            >
              <BookOpen className="h-6 w-6 text-background" />
            </span>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                {cls.code || "Class"}
              </p>
              <h1 className="font-display text-4xl tracking-wide text-balance">
                {cls.name}
              </h1>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
                {cls.instructor && (
                  <span className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" /> {cls.instructor}
                  </span>
                )}
                {cls.schedule && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> {cls.schedule}
                  </span>
                )}
                {cls.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" /> {cls.location}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <LayoutTemplate className="h-3.5 w-3.5" />{" "}
                  {templateLabel(cls.defaultTemplate)} default
                </span>
              </div>
            </div>
          </div>
          <ClassDialog
            classData={cls}
            trigger={
              <Button variant="outline" size="sm" className="shrink-0">
                <Settings2 className="h-4 w-4" /> Edit
              </Button>
            }
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Assignments column */}
        <section className="lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-2xl tracking-wide">
              <ClipboardList className="h-5 w-5 text-primary" /> Assignments
            </h2>
            <AssignmentDialog
              classes={classOptions}
              defaultClassId={classId}
              trigger={
                <Button size="sm" variant="outline">
                  <Plus className="h-4 w-4" /> Add
                </Button>
              }
            />
          </div>
          {assignments.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
              No assignments for this class yet.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {open.map((a) => (
                <AssignmentItem
                  key={a.id}
                  assignment={a}
                  className={cls.name}
                  classColor={cls.color}
                />
              ))}
              {done.length > 0 && (
                <>
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Completed
                  </p>
                  {done.map((a) => (
                    <AssignmentItem
                      key={a.id}
                      assignment={a}
                      className={cls.name}
                      classColor={cls.color}
                    />
                  ))}
                </>
              )}
            </div>
          )}
        </section>

        {/* Notes column */}
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-2xl tracking-wide">
              <StickyNote className="h-5 w-5 text-secondary" /> Notes
            </h2>
            <NoteDialog
              classes={classOptions}
              defaultClassId={classId}
              defaultTemplate={cls.defaultTemplate}
              trigger={
                <Button size="sm" variant="outline">
                  <Plus className="h-4 w-4" /> New
                </Button>
              }
            />
          </div>
          {notes.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
              No notes yet. Start one with the{" "}
              {templateLabel(cls.defaultTemplate)} template.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {notes.map((n) => (
                <NoteCard key={n.id} note={n} className={cls.name} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Files */}
      <section className="mt-10">
        <h2 className="mb-3 flex items-center gap-2 font-display text-2xl tracking-wide">
          <BookOpen className="h-5 w-5 text-primary" /> Resources &amp; files
        </h2>
        <FileManager
          files={files as FileRow[]}
          classes={classOptions.map((c) => ({
            id: c.id,
            name: c.name,
            color: c.color,
          }))}
          defaultClassId={classId}
          compact
        />
      </section>
    </div>
  )
}
