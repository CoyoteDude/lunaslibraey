import { getFiles } from "@/app/actions/files"
import { getClasses } from "@/app/actions/classes"
import { FileManager, type FileRow } from "@/components/file-manager"

export const metadata = { title: "Files" }

export default async function FilesPage() {
  const [files, classes] = await Promise.all([getFiles(), getClasses()])

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
          Library
        </p>
        <h1 className="font-display text-4xl tracking-wide text-foreground">
          Files &amp; embeds
        </h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          Upload digital textbooks, syllabi, lab handouts, and images. Everything
          is stored privately &mdash; only you can open it.
        </p>
      </header>

      <FileManager
        files={files as FileRow[]}
        classes={classes.map((c) => ({ id: c.id, name: c.name, color: c.color }))}
      />
    </div>
  )
}
