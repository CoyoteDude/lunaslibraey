import { getAssignments } from "@/app/actions/assignments"
import { getClasses } from "@/app/actions/classes"
import { AssignmentItem } from "@/components/assignment-item"
import { AssignmentDialog } from "@/components/assignment-dialog"
import { Button } from "@/components/ui/button"
import { Plus, ListChecks } from "lucide-react"
import { isPast } from "date-fns"

export default async function AssignmentsPage() {
  const [assignments, classes] = await Promise.all([
    getAssignments(),
    getClasses(),
  ])
  const classMap = new Map(classes.map((c) => [c.id, c]))
  const classOptions = classes.map((c) => ({ id: c.id, name: c.name }))

  const open = assignments.filter((a) => a.status !== "done")
  const done = assignments.filter((a) => a.status === "done")
  const overdue = open.filter((a) => a.dueDate && isPast(new Date(a.dueDate)))
  const upcoming = open.filter(
    (a) => !a.dueDate || !isPast(new Date(a.dueDate)),
  )

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl tracking-wide">Assignments</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {open.length} open · {done.length} done
          </p>
        </div>
        <AssignmentDialog
          classes={classOptions}
          trigger={
            <Button className="shrink-0">
              <Plus className="h-4 w-4" /> New
            </Button>
          }
        />
      </div>

      {assignments.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border bg-card/50 p-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/15 text-secondary">
            <ListChecks className="h-6 w-6" />
          </span>
          <div>
            <p className="font-display text-2xl tracking-wide">All clear</p>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">
              No assignments yet. Add one to start tracking your deadlines.
            </p>
          </div>
          <AssignmentDialog
            classes={classOptions}
            trigger={
              <Button>
                <Plus className="h-4 w-4" /> Add assignment
              </Button>
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {overdue.length > 0 && (
            <Section title="Overdue" tone="text-destructive">
              {overdue.map((a) => (
                <AssignmentItem
                  key={a.id}
                  assignment={a}
                  classColor={a.classId ? classMap.get(a.classId)?.color : undefined}
                />
              ))}
            </Section>
          )}
          <Section title="Upcoming">
            {upcoming.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
                Nothing upcoming. You&apos;re on top of it.
              </p>
            ) : (
              upcoming.map((a) => (
                <AssignmentItem
                  key={a.id}
                  assignment={a}
                  classColor={a.classId ? classMap.get(a.classId)?.color : undefined}
                />
              ))
            )}
          </Section>
          {done.length > 0 && (
            <Section title="Completed">
              {done.map((a) => (
                <AssignmentItem
                  key={a.id}
                  assignment={a}
                  classColor={a.classId ? classMap.get(a.classId)?.color : undefined}
                />
              ))}
            </Section>
          )}
        </div>
      )}
    </div>
  )
}

function Section({
  title,
  tone,
  children,
}: {
  title: string
  tone?: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h2
        className={`mb-3 font-mono text-xs uppercase tracking-[0.25em] ${tone ?? "text-muted-foreground"}`}
      >
        {title}
      </h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  )
}
