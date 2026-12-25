import { useEffect, useState } from "react"
import { Navigate, Outlet, useParams } from "react-router"
import { useAppSelector } from "@/app/hooks"
import { CreateTicketProvider } from "@/features/task/components/create-ticket-provider"
import { Sidebar } from "@/components/layout/sidebar"
import { setLastWorkspaceSlug } from "@/lib/last-workspace"
import type { WorkspaceOutletContext } from "@/features/workspace/useCurrentWorkspace"

const COLLAPSE_KEY = "teamflow-sidebar-collapsed"

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === "1"
  } catch {
    return false
  }
}

// app shell for /w/:slug/*, finds the workspace from the url
export function WorkspaceLayout() {
  const { slug } = useParams()
  const memberships = useAppSelector((state) => state.auth.user?.memberships)
  const workspace = memberships?.find((m) => m.slug === slug)
  const [collapsed, setCollapsed] = useState(readCollapsed)

  // collapse sidebar and remember it
  const toggleSidebar = () => {
    setCollapsed((prev) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, prev ? "0" : "1")
      } catch {
        // storage blocked, ignore
      }
      return !prev
    })
  }

  // remember it for next login
  useEffect(() => {
    if (workspace) setLastWorkspaceSlug(workspace.slug)
  }, [workspace])

  // unknown slug or not a member
  if (!workspace) return <Navigate to="/dashboard" replace />

  const context: WorkspaceOutletContext = { workspace }

  return (
    <CreateTicketProvider workspace={workspace}>
      <div className="flex h-screen overflow-hidden bg-canvas">
        <Sidebar workspace={workspace} collapsed={collapsed} onToggle={toggleSidebar} />

        {/* content floats as a panel next to the sidebar */}
        <main className="relative my-2 mr-2 min-w-0 flex-1 overflow-y-auto rounded-lg border border-hairline bg-surface-1">
          <Outlet context={context} />
        </main>
      </div>
    </CreateTicketProvider>
  )
}