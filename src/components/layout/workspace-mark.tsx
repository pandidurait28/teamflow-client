import { cn } from "@/lib/utils"

interface WorkspaceMarkProps {
  name: string
  logoUrl?: string | null
  className?: string
}

// workspace logo, or first letter on primary
function WorkspaceMark({ name, logoUrl, className }: WorkspaceMarkProps) {
  if (logoUrl) {
    return <img src={logoUrl} alt="" className={cn("size-5 shrink-0 rounded-[5px] object-cover", className)} />
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-primary text-xs font-semibold text-white",
        className
      )}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  )
}

export { WorkspaceMark }