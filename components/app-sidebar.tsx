"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { colorSwatch } from "@/lib/constants"
import {
  Home,
  BookOpen,
  NotebookPen,
  ListChecks,
  CalendarDays,
  FolderOpen,
  LogOut,
  User,
  Menu,
  X,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"

type ClassLink = { id: number; name: string; color: string }

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/classes", label: "Classes", icon: BookOpen },
  { href: "/notes", label: "Notes", icon: NotebookPen },
  { href: "/assignments", label: "Assignments", icon: ListChecks },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/files", label: "Files", icon: FolderOpen },
]

export function AppSidebar({
  classes,
  userName,
  avatarPath,
}: {
  classes: ClassLink[]
  userName: string
  avatarPath?: string | null
}) {
  const avatarSrc = avatarPath
    ? `/api/file?pathname=${encodeURIComponent(avatarPath)}`
    : null
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/sign-in")
    router.refresh()
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href)

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-border bg-sidebar px-4 py-3 md:hidden">
        <Link href="/" className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="font-display text-xl tracking-wide">starlab</span>
        </Link>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation"
          className="rounded-lg p-1.5 text-foreground hover:bg-sidebar-accent"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <aside
        className={cn(
          "z-40 flex w-full flex-col border-r border-sidebar-border bg-sidebar md:sticky md:top-0 md:h-dvh md:w-64",
          open ? "block" : "hidden md:flex",
        )}
      >
        <div className="hidden items-center gap-2 px-6 py-6 md:flex">
          <Sparkles className="h-6 w-6 text-primary" />
          <div>
            <p className="font-display text-2xl leading-none tracking-wide">
              starlab
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground text-pretty">
              Femme Chem vault of deadlines and anxiety
            </p>
          </div>
        </div>

        <nav className="flex flex-col gap-1 px-3 py-2">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                isActive(href)
                  ? "bg-primary/15 text-primary"
                  : "text-foreground/70 hover:bg-sidebar-accent hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        {classes.length > 0 && (
          <div className="px-3 py-2">
            <p className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              My classes
            </p>
            <div className="flex flex-col gap-0.5">
              {classes.map((c) => (
                <Link
                  key={c.id}
                  href={`/classes/${c.id}`}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors",
                    pathname === `/classes/${c.id}`
                      ? "bg-sidebar-accent text-foreground"
                      : "text-foreground/60 hover:bg-sidebar-accent hover:text-foreground",
                  )}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: colorSwatch(c.color) }}
                  />
                  <span className="truncate">{c.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto border-t border-sidebar-border p-3">
          <div className="flex items-center justify-between gap-2 rounded-xl px-3 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/40 bg-muted">
                {avatarSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarSrc || "/placeholder.svg"}
                    alt="Your profile picture"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4 text-muted-foreground" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{userName}</p>
                <p className="font-mono text-[10px] text-muted-foreground">
                  logged in
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}
