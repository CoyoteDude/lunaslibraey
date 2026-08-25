"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  updateAvatar,
  updateBanner,
  removeAvatar,
  removeBanner,
} from "@/app/actions/profile"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Sparkles,
  Pencil,
  ImageIcon,
  Trash2,
  Loader2,
  User,
  Heart,
} from "lucide-react"

function filePath(pathname: string | null | undefined) {
  if (!pathname) return null
  return `/api/file?pathname=${encodeURIComponent(pathname)}`
}

async function uploadImage(file: File): Promise<string> {
  const form = new FormData()
  form.append("file", file)
  const res = await fetch("/api/upload", { method: "POST", body: form })
  if (!res.ok) throw new Error("Upload failed")
  const data = await res.json()
  return data.pathname as string
}

export function ProfileBanner({
  avatarPath,
  bannerPath,
}: {
  avatarPath: string | null
  bannerPath: string | null
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<"avatar" | "banner" | null>(null)
  const avatarInput = useRef<HTMLInputElement>(null)
  const bannerInput = useRef<HTMLInputElement>(null)

  const avatarSrc = filePath(avatarPath)
  const bannerSrc = filePath(bannerPath)

  async function handleUpload(
    kind: "avatar" | "banner",
    file: File | undefined,
  ) {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file")
      return
    }
    setBusy(kind)
    try {
      const pathname = await uploadImage(file)
      if (kind === "avatar") await updateAvatar(pathname)
      else await updateBanner(pathname)
      toast.success(kind === "avatar" ? "Profile picture updated" : "Banner updated")
      router.refresh()
    } catch {
      toast.error("Upload failed, try again")
    } finally {
      setBusy(null)
    }
  }

  async function handleRemove(kind: "avatar" | "banner") {
    setBusy(kind)
    try {
      if (kind === "avatar") await removeAvatar()
      else await removeBanner()
      toast.success("Removed")
      router.refresh()
    } catch {
      toast.error("Could not remove")
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border">
      {/* Banner background */}
      <div className="relative h-44 w-full sm:h-52">
        {bannerSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bannerSrc || "/placeholder.svg"}
            alt="Your banner"
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "linear-gradient(120deg, oklch(0.82 0.09 235 / 0.55), oklch(0.9 0.03 320 / 0.5), oklch(0.83 0.1 350 / 0.55))",
            }}
            aria-hidden
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />

        {/* Edit button */}
        <div className="absolute right-3 top-3">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button
                  size="sm"
                  variant="secondary"
                  className="gap-1.5 bg-card/80 backdrop-blur-sm"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
              }
            />
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl tracking-wide">
                  Edit your look
                </DialogTitle>
                <DialogDescription>
                  Upload a profile picture and a banner to make this space yours.
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-6 pt-2">
                {/* Avatar row */}
                <div className="flex items-center gap-4">
                  <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-primary/50 bg-muted">
                    {avatarSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarSrc || "/placeholder.svg"}
                        alt="Your profile picture"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-7 w-7 text-muted-foreground" />
                    )}
                  </span>
                  <div className="flex flex-1 flex-col gap-1">
                    <p className="text-sm font-medium">Profile picture</p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={busy === "avatar"}
                        onClick={() => avatarInput.current?.click()}
                        className="gap-1.5"
                      >
                        {busy === "avatar" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImageIcon className="h-3.5 w-3.5" />
                        )}
                        Upload
                      </Button>
                      {avatarPath && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy === "avatar"}
                          onClick={() => handleRemove("avatar")}
                          className="gap-1.5 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </Button>
                      )}
                    </div>
                    <input
                      ref={avatarInput}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) =>
                        handleUpload("avatar", e.target.files?.[0])
                      }
                    />
                  </div>
                </div>

                {/* Banner row */}
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-medium">Banner</p>
                  <span className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
                    {bannerSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={bannerSrc || "/placeholder.svg"}
                        alt="Your banner"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-muted-foreground" />
                    )}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy === "banner"}
                      onClick={() => bannerInput.current?.click()}
                      className="gap-1.5"
                    >
                      {busy === "banner" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImageIcon className="h-3.5 w-3.5" />
                      )}
                      Upload
                    </Button>
                    {bannerPath && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy === "banner"}
                        onClick={() => handleRemove("banner")}
                        className="gap-1.5 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    )}
                    <input
                      ref={bannerInput}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) =>
                        handleUpload("banner", e.target.files?.[0])
                      }
                    />
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Content overlapping the banner */}
      <div className="relative -mt-12 px-6 pb-6 sm:px-8">
        <div className="flex items-end gap-4">
          <span className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-muted shadow-lg">
            {avatarSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarSrc || "/placeholder.svg"}
                alt="Your profile picture"
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-10 w-10 text-muted-foreground" />
            )}
          </span>
        </div>

        <div className="mt-4">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-secondary">
            <Sparkles className="h-3.5 w-3.5" />
            welcome back
          </p>
          <h1 className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-3xl tracking-wide text-balance sm:text-4xl">
            <Heart className="h-6 w-6 shrink-0 fill-foreground text-foreground" aria-hidden />
            <span>The Institute of Applied Procrastination &amp; Femininity</span>
            <Heart className="h-6 w-6 shrink-0 fill-foreground text-foreground" aria-hidden />
          </h1>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground text-pretty">
            <Heart className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden />
            {"Girl, it\u2019s due tomorrow"}
            <Heart className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden />
          </p>
        </div>
      </div>
    </section>
  )
}
