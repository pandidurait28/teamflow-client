import { useNavigate } from "react-router"
import { ChevronsUpDown, Plus } from "lucide-react"
import { useAppSelector } from "@/app/hooks"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/layout/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ROLE_LABEL } from "@/features/workspace/utils"
import type { WorkspaceMembership } from "@/features/workspace/types"

interface WorkspaceSwitcherProps {
    workspace: WorkspaceMembership
    collapsed: boolean
}

export function WorkspaceSwitcher({ workspace, collapsed }: WorkspaceSwitcherProps) {
    const navigate = useNavigate()
    const memberships = useAppSelector((state) => state.auth.user?.memberships) ?? []

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={`Workspace: ${workspace.name}. Switch workspace`}
                title={collapsed ? workspace.name : undefined}
                className={cn(
                    "flex h-8 items-center gap-2 rounded-md px-2 text-left outline-none transition-colors duration-150",
                    "hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-primary-focus/50 data-[state=open]:bg-surface-2",
                    collapsed ? "w-8 justify-center px-0" : "w-full"
                )}
            >
                <Avatar name={workspace.name} src={workspace.logoUrl} shape="square" className="size-5" />
                {!collapsed && (
                    <>
                        <span className="truncate text-sm font-medium text-ink">{workspace.name}</span>
                        <ChevronsUpDown className="ml-auto size-4 text-ink-subtle" strokeWidth={1.5} />
                    </>
                )}
            </DropdownMenuTrigger>

            <DropdownMenuContent align="start" className="w-64">
                <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                    value={workspace.workspaceId}
                    onValueChange={(id) => {
                        const next = memberships.find((m) => m.workspaceId === id)
                        if (next) navigate(`/w/${next.slug}/dashboard`)
                    }}
                >
                    {memberships.map((m) => (
                        <DropdownMenuRadioItem key={m.workspaceId} value={m.workspaceId} className="h-9">
                            <Avatar name={m.name} src={m.logoUrl} shape="square" className="size-5" />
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
            </DropdownMenuContent>
        </DropdownMenu>
    )
}