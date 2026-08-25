"use server"

import { db } from "@/lib/db"
import { assignments } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, asc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export async function getAssignments() {
  const userId = await getUserId()
  return db
    .select()
    .from(assignments)
    .where(eq(assignments.userId, userId))
    .orderBy(asc(assignments.dueDate))
}

export async function getAssignmentsForClass(classId: number) {
  const userId = await getUserId()
  return db
    .select()
    .from(assignments)
    .where(and(eq(assignments.userId, userId), eq(assignments.classId, classId)))
    .orderBy(asc(assignments.dueDate))
}

export async function createAssignment(input: {
  title: string
  classId?: number | null
  description?: string
  dueDate?: string | null
  priority?: string
  status?: string
}) {
  const userId = await getUserId()
  const rows = await db
    .insert(assignments)
    .values({
      userId,
      title: input.title,
      classId: input.classId ?? null,
      description: input.description || null,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      priority: input.priority || "medium",
      status: input.status || "todo",
    })
    .returning()
  revalidatePath("/assignments")
  revalidatePath("/")
  return rows[0]
}

export async function updateAssignment(
  id: number,
  input: Partial<{
    title: string
    description: string
    dueDate: string | null
    priority: string
    status: string
    classId: number | null
  }>,
) {
  const userId = await getUserId()
  const { dueDate, ...rest } = input
  await db
    .update(assignments)
    .set({
      ...rest,
      ...(dueDate !== undefined
        ? { dueDate: dueDate ? new Date(dueDate) : null }
        : {}),
      updatedAt: new Date(),
    })
    .where(and(eq(assignments.id, id), eq(assignments.userId, userId)))
  revalidatePath("/assignments")
  revalidatePath("/")
}

export async function toggleAssignmentStatus(id: number, status: string) {
  const userId = await getUserId()
  await db
    .update(assignments)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(assignments.id, id), eq(assignments.userId, userId)))
  revalidatePath("/assignments")
  revalidatePath("/")
}

export async function deleteAssignment(id: number) {
  const userId = await getUserId()
  await db
    .delete(assignments)
    .where(and(eq(assignments.id, id), eq(assignments.userId, userId)))
  revalidatePath("/assignments")
  revalidatePath("/")
}
