"use server"

import { db } from "@/lib/db"
import { classes, notes, assignments, files } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, asc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export async function getClasses() {
  const userId = await getUserId()
  return db
    .select()
    .from(classes)
    .where(eq(classes.userId, userId))
    .orderBy(asc(classes.name))
}

export async function getClass(id: number) {
  const userId = await getUserId()
  const rows = await db
    .select()
    .from(classes)
    .where(and(eq(classes.id, id), eq(classes.userId, userId)))
    .limit(1)
  return rows[0] ?? null
}

export async function createClass(input: {
  name: string
  code?: string
  instructor?: string
  color?: string
  location?: string
  schedule?: string
  defaultTemplate?: string
}) {
  const userId = await getUserId()
  const rows = await db
    .insert(classes)
    .values({
      userId,
      name: input.name,
      code: input.code || null,
      instructor: input.instructor || null,
      color: input.color || "pink",
      location: input.location || null,
      schedule: input.schedule || null,
      defaultTemplate: input.defaultTemplate || "cornell",
    })
    .returning()
  revalidatePath("/")
  revalidatePath("/classes")
  return rows[0]
}

export async function updateClass(
  id: number,
  input: Partial<{
    name: string
    code: string
    instructor: string
    color: string
    location: string
    schedule: string
    defaultTemplate: string
  }>,
) {
  const userId = await getUserId()
  await db
    .update(classes)
    .set({ ...input, updatedAt: new Date() })
    .where(and(eq(classes.id, id), eq(classes.userId, userId)))
  revalidatePath("/classes")
  revalidatePath(`/classes/${id}`)
}

export async function deleteClass(id: number) {
  const userId = await getUserId()
  // Detach related content rather than orphaning it under a dead classId.
  await db
    .update(notes)
    .set({ classId: null })
    .where(and(eq(notes.classId, id), eq(notes.userId, userId)))
  await db
    .update(assignments)
    .set({ classId: null })
    .where(and(eq(assignments.classId, id), eq(assignments.userId, userId)))
  await db
    .update(files)
    .set({ classId: null })
    .where(and(eq(files.classId, id), eq(files.userId, userId)))
  await db
    .delete(classes)
    .where(and(eq(classes.id, id), eq(classes.userId, userId)))
  revalidatePath("/")
  revalidatePath("/classes")
}
