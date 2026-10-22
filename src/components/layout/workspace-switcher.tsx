import { useNavigate } from "react-router"
import { ChevronDown, Plus } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/app/hooks"
import { cn } from "@/lib/utils"
import { WorkspaceMark } from "@/components/layout/workspace-mark"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { clearCredentials } from "@/features/auth/authSlice"
import { useLogout } from "@/features/auth/hooks"
import { assignableRoles, ROLE_LABEL } from "@/features/workspace/utils"
import { queryClient } from "@/lib/query-client"
import type { WorkspaceMembership } from "@/features/workspace/types"

interface WorkspaceSwitcherProps {
  workspace: WorkspaceMembership
  collapsed: boolean
}

export function WorkspaceSwitcher({ workspace, collapsed }: WorkspaceSwitcherProps) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const memberships = useAppSelector((state) => state.auth.user?.memberships) ?? []
  const base = `/w/${workspace.slug}`

  // admins and managers can invite, everyone else just sees the list
  const canInvite = assignableRoles(workspace.role).length > 0

  // sign out, then clear everything even if the request fails
  const logout = useLogout({
    onSettled: () => {
      dispatch(clearCredentials())
      queryClient.clear()
      navigate("/login", { replace: true })
    },
  })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Workspace: ${workspace.name}. Open workspace menu`}
        title={collapsed ? workspace.name : undefined}
        className={cn(
          "flex h-8 min-w-0 items-center gap-2 rounded-md px-1.5 outline-none transition-colors duration-150",
          "hover:bg-surface-3/50 focus-visible:ring-2 focus-visible:ring-primary-focus/50 data-[state=open]:bg-surface-3/50",
          collapsed && "w-8 justify-center px-0"
        )}
      >
        <WorkspaceMark name={workspace.name} logoUrl={workspace.logoUrl} />
        {!collapsed && (
          <>
            <span className="truncate text-sm font-medium text-ink">{workspace.name}</span>
            <ChevronDown className="size-3.5 shrink-0 text-ink-subtle" strokeWidth={1.5} />
          </>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuItem onSelect={() => navigate(`${base}/settings`)}>Settings</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate(`${base}/members`)}>
          {canInvite ? "Invite and manage members" : "Members"}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Switch workspace</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-64">
            <DropdownMenuRadioGroup
              value={workspace.workspaceId}
              onValueChange={(id) => {
                const next = memberships.find((m) => m.workspaceId === id)
                if (next) navigate(`/w/${next.slug}/dashboard`)
              }}
            >
              {memberships.map((m) => (
                <DropdownMenuRadioItem key={m.workspaceId} value={m.workspaceId} className="h-9">
                  <WorkspaceMark name={m.name} logoUrl={m.logoUrl} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm leading-4 text-ink">{m.name}</span>
                    <span className="text-xs leading-4 text-ink-subtle">{ROLE_LABEL[m.role]}</span>
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>

            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => navigate("/onboarding")}>
              <Plus strokeWidth={1.5} />
              Create workspace
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => logout.mutate()}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}