"use server"

import { db } from "@/lib/db"
import { profile } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { eq } from "drizzle-orm"
import { del } from "@vercel/blob"
import { revalidatePath } from "next/cache"

export async function getProfile() {
  const userId = await getUserId()
  const rows = await db
    .select()
    .from(profile)
    .where(eq(profile.userId, userId))
    .limit(1)
  return rows[0] ?? null
}

async function upsertProfile(
  userId: string,
  patch: { avatarPath?: string | null; bannerPath?: string | null },
) {
  const existing = await db
    .select()
    .from(profile)
    .where(eq(profile.userId, userId))
    .limit(1)

  if (existing[0]) {
    const rows = await db
      .update(profile)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(profile.userId, userId))
      .returning()
    return { row: rows[0], previous: existing[0] }
  }

  const rows = await db
    .insert(profile)
    .values({ userId, ...patch })
    .returning()
  return { row: rows[0], previous: null }
}

// Delete a blob by pathname, best-effort. Uploaded pathnames are namespaced
// under the user id, so guard against touching anything outside that prefix.
async function safeDeleteBlob(userId: string, pathname: string | null) {
  if (!pathname || !pathname.startsWith(`${userId}/`)) return
  try {
    await del(pathname)
  } catch (err) {
    console.error("[v0] profile blob delete failed:", err)
  }
}

export async function updateAvatar(pathname: string) {
  const userId = await getUserId()
  const { previous } = await upsertProfile(userId, { avatarPath: pathname })
  if (previous?.avatarPath && previous.avatarPath !== pathname) {
    await safeDeleteBlob(userId, previous.avatarPath)
  }
  revalidatePath("/", "layout")
}

export async function updateBanner(pathname: string) {
  const userId = await getUserId()
  const { previous } = await upsertProfile(userId, { bannerPath: pathname })
  if (previous?.bannerPath && previous.bannerPath !== pathname) {
    await safeDeleteBlob(userId, previous.bannerPath)
  }
  revalidatePath("/", "layout")
}

export async function removeAvatar() {
  const userId = await getUserId()
  const { previous } = await upsertProfile(userId, { avatarPath: null })
  await safeDeleteBlob(userId, previous?.avatarPath ?? null)
  revalidatePath("/", "layout")
}

export async function removeBanner() {
  const userId = await getUserId()
  const { previous } = await upsertProfile(userId, { bannerPath: null })
  await safeDeleteBlob(userId, previous?.bannerPath ?? null)
  revalidatePath("/", "layout")
}
