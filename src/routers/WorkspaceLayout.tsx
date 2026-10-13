import { useEffect } from "react"
import { Navigate, Outlet, useParams } from "react-router"
import { useAppSelector } from "@/app/hooks"
import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { setLastWorkspaceSlug } from "@/lib/last-workspace"
import type { WorkspaceOutletContext } from "@/features/workspace/useCurrentWorkspace"

// app shell for /w/:slug/*, finds the workspace from the url
export function WorkspaceLayout() {
  const { slug } = useParams()
  const memberships = useAppSelector((state) => state.auth.user?.memberships)
  const workspace = memberships?.find((m) => m.slug === slug)

  // remember it for next login
  useEffect(() => {
    if (workspace) setLastWorkspaceSlug(workspace.slug)
  }, [workspace])

  // unknown slug or not a member
  if (!workspace) return <Navigate to="/dashboard" replace />

  const context: WorkspaceOutletContext = { workspace }

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      <Sidebar workspace={workspace} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar workspaceName={workspace.name} />
        <main className="min-w-0 flex-1 overflow-y-auto">
          <Outlet context={context} />
        </main>
      </div>
    </div>
  )
}