import { cn } from "@/lib/utils"

interface AvatarProps {
  name: string
  src?: string | null
  // circle for people, square for workspaces
  shape?: "circle" | "square"
  className?: string
}

// first letters of the first two words
function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?"
}

function Avatar({ name, src, shape = "circle", className }: AvatarProps) {
  const radius = shape === "circle" ? "rounded-full" : "rounded-md"

  if (src) {
    return <img src={src} alt="" className={cn("size-6 shrink-0 object-cover", radius, className)} />
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-6 shrink-0 items-center justify-center bg-surface-3 text-xs font-medium text-ink-muted",
        radius,
        className
      )}
    >
      {initials(name)}
    </span>
  )
}

export { Avatar }