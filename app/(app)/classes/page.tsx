import Link from "next/link"
import { getClasses } from "@/app/actions/classes"
import { getAssignments } from "@/app/actions/assignments"
import { ClassDialog } from "@/components/class-dialog"
import { colorSwatch } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import { Plus, BookOpen } from "lucide-react"

export default async function ClassesPage() {
  const [classes, assignments] = await Promise.all([
    getClasses(),
    getAssignments(),
  ])

  const openByClass = new Map<number, number>()
  for (const a of assignments) {
    if (a.classId && a.status !== "done") {
      openByClass.set(a.classId, (openByClass.get(a.classId) ?? 0) + 1)
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl tracking-wide">Classes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every course has its own space for notes, files, and deadlines.
          </p>
        </div>
        <ClassDialog
          trigger={
            <Button className="shrink-0">
              <Plus className="h-4 w-4" /> New class
            </Button>
          }
        />
      </div>

      {classes.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border bg-card/50 p-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <BookOpen className="h-6 w-6" />
          </span>
          <div>
            <p className="font-display text-2xl tracking-wide">No classes yet</p>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">
              Add your first class to start organizing your semester.
            </p>
          </div>
          <ClassDialog
            trigger={
              <Button>
                <Plus className="h-4 w-4" /> Add a class
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((c) => {
            const open = openByClass.get(c.id) ?? 0
            return (
              <Link
                key={c.id}
                href={`/classes/${c.id}`}
                className="group relative overflow-hidden rounded-3xl border border-border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
              >
                <div
                  className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-30 blur-2xl transition-opacity group-hover:opacity-50"
                  style={{ backgroundColor: colorSwatch(c.color) }}
                  aria-hidden
                />
                <div className="relative">
                  <span
                    className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: colorSwatch(c.color) }}
                  >
                    <BookOpen className="h-5 w-5 text-background" />
                  </span>
                  <h2 className="font-display text-xl tracking-wide text-balance">
                    {c.name}
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {c.code || "No code"}
                    {c.instructor ? ` · ${c.instructor}` : ""}
                  </p>
                  {c.schedule && (
                    <p className="mt-3 font-mono text-xs text-muted-foreground">
                      {c.schedule}
                      {c.location ? ` · ${c.location}` : ""}
                    </p>
                  )}
                  <p className="mt-4 text-xs text-secondary">
                    {open} open assignment{open === 1 ? "" : "s"}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
