import { getAssignments } from "@/app/actions/assignments"
import { getClasses } from "@/app/actions/classes"
import { StudyCalendar } from "@/components/study-calendar"

export default async function CalendarPage() {
  const [assignments, classes] = await Promise.all([
    getAssignments(),
    getClasses(),
  ])
  const classMap = new Map(classes.map((c) => [c.id, c]))

  const items = assignments
    .filter((a) => a.dueDate)
    .map((a) => ({
      id: a.id,
      title: a.title,
      dueDate: new Date(a.dueDate as Date).toISOString(),
      status: a.status,
      classColor: a.classId ? classMap.get(a.classId)?.color : undefined,
    }))

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
      <div className="mb-6">
        <h1 className="font-display text-4xl tracking-wide">Calendar</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every deadline, color-coded by class.
        </p>
      </div>
      <StudyCalendar items={items} />
    </div>
  )
}
