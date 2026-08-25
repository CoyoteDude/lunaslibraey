"use server"

import { db } from "@/lib/db"
import { notes } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export async function getNotes() {
  const userId = await getUserId()
  return db
    .select()
    .from(notes)
    .where(eq(notes.userId, userId))
    .orderBy(desc(notes.pinned), desc(notes.updatedAt))
}

export async function getNotesForClass(classId: number) {
  const userId = await getUserId()
  return db
    .select()
    .from(notes)
    .where(and(eq(notes.userId, userId), eq(notes.classId, classId)))
    .orderBy(desc(notes.pinned), desc(notes.updatedAt))
}

export async function getNote(id: number) {
  const userId = await getUserId()
  const rows = await db
    .select()
    .from(notes)
    .where(and(eq(notes.id, id), eq(notes.userId, userId)))
    .limit(1)
  return rows[0] ?? null
}

export async function createNote(input: {
  title: string
  classId?: number | null
  template?: string
  color?: string
  content?: string
}) {
  const userId = await getUserId()
  const rows = await db
    .insert(notes)
    .values({
      userId,
      title: input.title,
      classId: input.classId ?? null,
      template: input.template || "lecture",
      color: input.color || "pink",
      content: input.content ?? "",
    })
    .returning()
  revalidatePath("/notes")
  revalidatePath("/")
  return rows[0]
}

export async function updateNote(
  id: number,
  input: Partial<{
    title: string
    content: string
    template: string
    color: string
    classId: number | null
    pinned: boolean
  }>,
) {
  const userId = await getUserId()
  await db
    .update(notes)
    .set({ ...input, updatedAt: new Date() })
    .where(and(eq(notes.id, id), eq(notes.userId, userId)))
  revalidatePath("/notes")
  revalidatePath(`/notes/${id}`)
}

export async function deleteNote(id: number) {
  const userId = await getUserId()
  await db.delete(notes).where(and(eq(notes.id, id), eq(notes.userId, userId)))
  revalidatePath("/notes")
  revalidatePath("/")
}
