import Link from "next/link"
import { getSessionUser } from "@/lib/session"
import { getClasses } from "@/app/actions/classes"
import { getAssignments } from "@/app/actions/assignments"
import { getNotes } from "@/app/actions/notes"
import { getProfile } from "@/app/actions/profile"
import { QuickActions } from "@/components/quick-actions"
import { AssignmentItem } from "@/components/assignment-item"
import { ProfileBanner } from "@/components/profile-banner"
import { colorSwatch } from "@/lib/constants"
import { BookOpen, NotebookPen, ListChecks, ArrowRight } from "lucide-react"

export default async function HomePage() {
  const [user, classes, assignments, notes, userProfile] = await Promise.all([
    getSessionUser(),
    getClasses(),
    getAssignments(),
    getNotes(),
    getProfile(),
  ])

  const classMap = new Map(classes.map((c) => [c.id, c]))
  const openAssignments = assignments.filter((a) => a.status !== "done")
  const dueSoon = openAssignments
    .filter((a) => a.dueDate)
    .slice(0, 5)
  const noDate = openAssignments.filter((a) => !a.dueDate).slice(0, 3)

  const classOptions = classes.map((c) => ({
    id: c.id,
    name: c.name,
    defaultTemplate: c.defaultTemplate,
  }))

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Banner */}
      <ProfileBanner
        avatarPath={userProfile?.avatarPath ?? null}
        bannerPath={userProfile?.bannerPath ?? null}
      />

      {/* Quick actions */}
      <section className="mt-8">
        <h2 className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
          Quick actions
        </h2>
        <QuickActions classes={classOptions} />
      </section>

      {/* Stats */}
      <section className="mt-8 grid grid-cols-3 gap-3">
        <StatCard
          href="/classes"
          icon={<BookOpen className="h-4 w-4" />}
          value={classes.length}
          label="Classes"
        />
        <StatCard
          href="/assignments"
          icon={<ListChecks className="h-4 w-4" />}
          value={openAssignments.length}
          label="To do"
        />
        <StatCard
          href="/notes"
          icon={<NotebookPen className="h-4 w-4" />}
          value={notes.length}
          label="Notes"
        />
      </section>

      {/* Due soon */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-2xl tracking-wide">Due soon</h2>
          <Link
            href="/assignments"
            className="flex items-center gap-1 text-sm text-secondary hover:underline"
          >
            All assignments <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {dueSoon.length === 0 && noDate.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
            <p className="text-sm text-muted-foreground text-pretty">
              Nothing due right now. Enjoy the calm, or add an assignment to
              stay ahead.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {dueSoon.map((a) => (
              <AssignmentItem
                key={a.id}
                assignment={a}
                classColor={
                  a.classId ? classMap.get(a.classId)?.color : undefined
                }
              />
            ))}
            {noDate.map((a) => (
              <AssignmentItem
                key={a.id}
                assignment={a}
                classColor={
                  a.classId ? classMap.get(a.classId)?.color : undefined
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Classes preview */}
      {classes.length > 0 && (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-2xl tracking-wide">My classes</h2>
            <Link
              href="/classes"
              className="flex items-center gap-1 text-sm text-secondary hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {classes.slice(0, 4).map((c) => (
              <Link
                key={c.id}
                href={`/classes/${c.id}`}
                className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
              >
                <span
                  className="h-10 w-10 shrink-0 rounded-xl"
                  style={{ backgroundColor: colorSwatch(c.color) }}
                  aria-hidden
                />
                <div className="min-w-0">
                  <p className="truncate font-medium">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {c.code || "No code"}
                    {c.instructor ? ` · ${c.instructor}` : ""}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function StatCard({
  href,
  icon,
  value,
  label,
}: {
  href: string
  icon: React.ReactNode
  value: number
  label: string
}) {
  return (
    <Link
      href={href}
      className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
    >
      <span className="flex items-center gap-1.5 text-muted-foreground">
        {icon}
      </span>
      <span className="font-display text-3xl tracking-wide">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </Link>
  )
}
