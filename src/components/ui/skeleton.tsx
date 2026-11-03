import { cn } from "@/lib/utils"

// loading placeholder shaped like the content
function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-sm bg-surface-3 motion-reduce:animate-none", className)}
    />
  )
}

export { Skeleton }