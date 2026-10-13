import { useMatches } from "react-router"
import { ChevronRight } from "lucide-react"
import { UserMenu } from "@/components/layout/user-menu"

// page title comes from the route handle
function usePageTitle() {
  const matches = useMatches()
  for (let i = matches.length - 1; i >= 0; i--) {
    const handle = matches[i].handle as { title?: string } | undefined
    if (handle?.title) return handle.title
  }
  return null
}

export function Topbar({ workspaceName }: { workspaceName: string }) {
  const title = usePageTitle()

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-hairline px-4">
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
        <span className="truncate text-ink-muted">{workspaceName}</span>
        {title && (
          <>
            <ChevronRight className="size-4 shrink-0 text-ink-subtle" strokeWidth={1.5} />
            <span className="truncate font-medium text-ink">{title}</span>
          </>
        )}
      </nav>

      <div className="flex items-center gap-2">
        <UserMenu />
      </div>
    </header>
  )
}