"use client"

import type React from "react"
import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { saveFileRecord, deleteFile } from "@/app/actions/files"
import { colorSwatch } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Upload,
  FileText,
  ImageIcon,
  File as FileIcon,
  Trash2,
  Download,
  Eye,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"

type ClassOption = { id: number; name: string; color: string }

export type FileRow = {
  id: number
  name: string
  url: string
  contentType: string | null
  size: number | null
  category: string
  classId: number | null
}

const CATEGORIES = [
  { value: "textbook", label: "Textbook" },
  { value: "syllabus", label: "Syllabus" },
  { value: "image", label: "Image" },
  { value: "resource", label: "Resource" },
]

function pathnameFromUrl(url: string) {
  try {
    return new URL(url).pathname.replace(/^\/+/, "")
  } catch {
    return url
  }
}

function fileHref(url: string) {
  return `/api/file?pathname=${encodeURIComponent(pathnameFromUrl(url))}`
}

function iconFor(type: string | null) {
  if (type?.startsWith("image/")) return ImageIcon
  if (type === "application/pdf") return FileText
  return FileIcon
}

function humanSize(bytes: number | null) {
  if (!bytes) return ""
  const units = ["B", "KB", "MB", "GB"]
  let n = bytes
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i++
  }
  return `${n.toFixed(n < 10 && i > 0 ? 1 : 0)} ${units[i]}`
}

export function FileManager({
  files,
  classes,
  defaultClassId,
  compact,
}: {
  files: FileRow[]
  classes: ClassOption[]
  defaultClassId?: number
  compact?: boolean
}) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [category, setCategory] = useState("resource")
  const [classId, setClassId] = useState<string>(
    defaultClassId ? String(defaultClassId) : "none",
  )
  const [preview, setPreview] = useState<FileRow | null>(null)
  const classMap = new Map(classes.map((c) => [c.id, c]))

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return
    setUploading(true)
    try {
      for (const file of Array.from(fileList)) {
        const form = new FormData()
        form.append("file", file)
        const res = await fetch("/api/upload", { method: "POST", body: form })
        if (!res.ok) throw new Error("upload failed")
        const data = await res.json()
        await saveFileRecord({
          name: data.name,
          url: data.url,
          contentType: data.contentType,
          size: data.size,
          category,
          classId: classId === "none" ? null : Number(classId),
        })
      }
      toast.success("Uploaded")
      router.refresh()
    } catch {
      toast.error("Upload failed. Try a smaller file.")
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  async function remove(id: number) {
    await deleteFile(id)
    toast.success("File deleted")
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Upload zone */}
      <div className="rounded-3xl border border-dashed border-border bg-card/50 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-2">
            <label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Category
            </label>
            <Select value={category} onValueChange={(v) => setCategory(v ?? "other")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {!compact && (
            <div className="flex flex-1 flex-col gap-2">
              <label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Class
              </label>
              <Select value={classId} onValueChange={(v) => setClassId(v ?? "none")}>
                <SelectTrigger>
                  <SelectValue placeholder="No class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No class</SelectItem>
                  {classes.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <Button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="shrink-0"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Uploading
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" /> Upload files
              </>
            )}
          </Button>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          onChange={(e) => handleFiles(e.target.files)}
        />
        <p className="mt-3 text-center font-mono text-[10px] text-muted-foreground">
          textbooks · syllabi · images · pdfs — stored privately, only you can
          open them
        </p>
      </div>

      {/* File grid */}
      {files.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground">
          No files yet. Upload a syllabus or textbook to embed it here.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((f) => {
            const Icon = iconFor(f.contentType)
            const isImage = f.contentType?.startsWith("image/")
            const cls = f.classId ? classMap.get(f.classId) : null
            return (
              <div
                key={f.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
              >
                <button
                  onClick={() => setPreview(f)}
                  className="relative flex h-32 items-center justify-center overflow-hidden bg-muted/50"
                >
                  {isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={fileHref(f.url) || "/placeholder.svg"}
                      alt={f.name}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <Icon className="h-10 w-10 text-muted-foreground" />
                  )}
                  <span className="absolute right-2 top-2 rounded-full bg-background/80 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-foreground backdrop-blur">
                    {f.category}
                  </span>
                </button>
                <div className="flex items-start justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{f.name}</p>
                    <p className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                      {cls && (
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: colorSwatch(cls.color) }}
                        />
                      )}
                      {humanSize(f.size)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-0.5">
                    <a
                      href={fileHref(f.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={f.name}
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                      aria-label="Download file"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                    <button
                      onClick={() => remove(f.id)}
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive"
                      aria-label="Delete file"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Preview dialog */}
      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-h-[90dvh] max-w-3xl overflow-hidden">
          <DialogHeader>
            <DialogTitle className="truncate pr-8">{preview?.name}</DialogTitle>
          </DialogHeader>
          {preview && (
            <div className="max-h-[70dvh] overflow-auto rounded-xl">
              {preview.contentType?.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={fileHref(preview.url) || "/placeholder.svg"}
                  alt={preview.name}
                  className="w-full rounded-xl"
                />
              ) : preview.contentType === "application/pdf" ? (
                <iframe
                  src={fileHref(preview.url)}
                  title={preview.name}
                  className="h-[70dvh] w-full rounded-xl border-0"
                />
              ) : (
                <div className="flex flex-col items-center gap-4 p-10 text-center">
                  <FileIcon className="h-12 w-12 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    This file type can&apos;t be previewed inline.
                  </p>
                  <a href={fileHref(preview.url)} target="_blank" rel="noopener noreferrer" download={preview.name}>
                    <Button>
                      <Download className="h-4 w-4" /> Download
                    </Button>
                  </a>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
