import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { cn } from "@/lib/utils"

export function Markdown({
  content,
  className,
}: {
  content: string
  className?: string
}) {
  if (!content.trim()) {
    return (
      <p className="text-sm italic text-muted-foreground">
        Nothing here yet. Start writing to see it come to life.
      </p>
    )
  }

  return (
    <div
      className={cn(
        "max-w-none text-sm leading-relaxed text-foreground/90",
        "[&_h1]:mb-3 [&_h1]:mt-5 [&_h1]:font-display [&_h1]:text-2xl [&_h1]:tracking-wide [&_h1]:text-primary",
        "[&_h2]:mb-2 [&_h2]:mt-5 [&_h2]:font-display [&_h2]:text-xl [&_h2]:tracking-wide [&_h2]:text-secondary",
        "[&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:font-semibold [&_h3]:text-accent",
        "[&_p]:my-2.5",
        "[&_ul]:my-2.5 [&_ul]:ml-5 [&_ul]:list-disc [&_ul]:marker:text-primary",
        "[&_ol]:my-2.5 [&_ol]:ml-5 [&_ol]:list-decimal [&_ol]:marker:text-secondary",
        "[&_li]:my-1",
        "[&_a]:text-secondary [&_a]:underline [&_a]:underline-offset-2",
        "[&_strong]:font-semibold [&_strong]:text-foreground",
        "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-accent",
        "[&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-muted [&_pre]:p-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
        "[&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground",
        "[&_hr]:my-5 [&_hr]:border-border",
        "[&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:bg-muted [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-1.5",
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  )
}
