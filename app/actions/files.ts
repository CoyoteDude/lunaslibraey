"use server"

import { db } from "@/lib/db"
import { files } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, desc, eq } from "drizzle-orm"
import { del } from "@vercel/blob"
import { revalidatePath } from "next/cache"

export async function getFiles() {
  const userId = await getUserId()
  return db
    .select()
    .from(files)
    .where(eq(files.userId, userId))
    .orderBy(desc(files.createdAt))
}

export async function getFilesForClass(classId: number) {
  const userId = await getUserId()
  return db
    .select()
    .from(files)
    .where(and(eq(files.userId, userId), eq(files.classId, classId)))
    .orderBy(desc(files.createdAt))
}

export async function saveFileRecord(input: {
  name: string
  url: string
  contentType?: string
  size?: number
  classId?: number | null
  category?: string
}) {
  const userId = await getUserId()
  const rows = await db
    .insert(files)
    .values({
      userId,
      name: input.name,
      url: input.url,
      contentType: input.contentType || null,
      size: input.size ?? null,
      classId: input.classId ?? null,
      category: input.category || "resource",
    })
    .returning()
  revalidatePath("/files")
  return rows[0]
}

export async function deleteFile(id: number) {
  const userId = await getUserId()
  const rows = await db
    .select()
    .from(files)
    .where(and(eq(files.id, id), eq(files.userId, userId)))
    .limit(1)
  const record = rows[0]
  if (!record) return

  try {
    await del(record.url)
  } catch (err) {
    console.error("[v0] blob delete failed:", err)
  }

  await db.delete(files).where(and(eq(files.id, id), eq(files.userId, userId)))
  revalidatePath("/files")
}
