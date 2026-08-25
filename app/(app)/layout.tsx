import type React from "react"
import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/session"
import { getClasses } from "@/app/actions/classes"
import { getProfile } from "@/app/actions/profile"
import { AppSidebar } from "@/components/app-sidebar"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getSessionUser()
  if (!user) redirect("/sign-in")

  const [classes, userProfile] = await Promise.all([getClasses(), getProfile()])

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <AppSidebar
        userName={user.name || user.email}
        avatarPath={userProfile?.avatarPath ?? null}
        classes={classes.map((c) => ({
          id: c.id,
          name: c.name,
          color: c.color,
        }))}
      />
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  )
}
