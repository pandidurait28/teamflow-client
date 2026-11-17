import { Navigate } from "react-router"
import { useAppSelector } from "@/app/hooks"
import { getLastWorkspaceSlug } from "@/lib/last-workspace"

// /dashboard opens the last used workspace, or the first one
export function WorkspaceRedirect() {
  const memberships = useAppSelector((state) => state.auth.user?.memberships) ?? []
  const last = getLastWorkspaceSlug()
  const target = memberships.find((m) => m.slug === last) ?? memberships[0]

  if (!target) return <Navigate to="/invitations" replace />
  return <Navigate to={`/w/${target.slug}/dashboard`} replace />
}