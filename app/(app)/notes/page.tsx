import { getNotes } from "@/app/actions/notes"
import { getClasses } from "@/app/actions/classes"
import { NoteCard } from "@/components/note-card"
import { NoteDialog } from "@/components/note-dialog"
import { Button } from "@/components/ui/button"
import { Plus, NotebookPen } from "lucide-react"

export default async function NotesPage() {
  const [notes, classes] = await Promise.all([getNotes(), getClasses()])
  const classOptions = classes.map((c) => ({
    id: c.id,
    name: c.name,
    defaultTemplate: c.defaultTemplate,
  }))

  const pinned = notes.filter((n) => n.pinned)
  const rest = notes.filter((n) => !n.pinned)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl tracking-wide">Notes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Color-coded, templated, and always saved.
          </p>
        </div>
        <NoteDialog
          classes={classOptions}
          trigger={
            <Button className="shrink-0">
              <Plus className="h-4 w-4" /> New note
            </Button>
          }
        />
      </div>

      {notes.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border bg-card/50 p-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <NotebookPen className="h-6 w-6" />
          </span>
          <div>
            <p className="font-display text-2xl tracking-wide">No notes yet</p>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">
              Create your first note and pick a template to get started.
            </p>
          </div>
          <NoteDialog
            classes={classOptions}
            trigger={
              <Button>
                <Plus className="h-4 w-4" /> Write a note
              </Button>
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {pinned.length > 0 && (
            <section>
              <h2 className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
                Pinned
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pinned.map((n) => (
                  <NoteCard key={n.id} note={n} />
                ))}
              </div>
            </section>
          )}
          <section>
            {pinned.length > 0 && (
              <h2 className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
                All notes
              </h2>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((n) => (
                <NoteCard key={n.id} note={n} />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
