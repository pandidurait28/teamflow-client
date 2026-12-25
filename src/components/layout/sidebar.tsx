import { Fragment, useState } from "react"
import { NavLink } from "react-router"
import {
  ChevronDown,
  CircleCheckBig,
  Folder,
  FolderKanban,
  LayoutDashboard,
  LayoutList,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { WorkspaceSwitcher } from "@/components/layout/workspace-switcher"
import { UserMenu } from "@/components/layout/user-menu"
import { CommandMenu } from "@/features/overview/components/command-menu"
import { NotificationBell } from "@/features/notification/components/notification-bell"
import { useProjects } from "@/features/project/hooks"
import { hasPermission, P } from "@/features/rbac/permissions"
import { useCreateTicket } from "@/features/task/create-ticket-context"
import type { WorkspaceMembership } from "@/features/workspace/types"

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

interface NavGroup {
  // no title = always visible, no heading
  title?: string
  items: NavItem[]
}

// add new pages and groups here
const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      { to: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "my-tasks", label: "My tasks", icon: CircleCheckBig },
    ],
  },
  {
    title: "Workspace",
    items: [
      { to: "members", label: "Members", icon: Users },
      { to: "settings", label: "Settings", icon: Settings },
    ],
  },
]

interface SidebarProps {
  workspace: WorkspaceMembership
  collapsed: boolean
  onToggle: () => void
}

function NavRow({
  item,
  slug,
  collapsed,
  end = false,
}: {
  item: NavItem
  slug: string
  collapsed: boolean
  end?: boolean
}) {
  const Icon = item.icon

  return (
    <NavLink
      to={`/w/${slug}/${item.to}`}
      end={end}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          "rounded-md outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
          collapsed
            ? "flex flex-col items-center gap-1 px-1 py-1.5 text-xs"
            : "flex h-8 items-center gap-2.5 px-2 text-sm",
          isActive
            ? "bg-surface-3 text-ink"
            : "text-ink-muted hover:bg-surface-3/50 hover:text-ink"
        )
      }
    >
      <Icon className="size-4 shrink-0" strokeWidth={1.5} />
      <span className={cn("truncate", collapsed && "w-full text-center")}>{item.label}</span>
    </NavLink>
  )
}

// collapsible group with a small heading
function NavSection({ group, slug }: { group: NavGroup; slug: string }) {
  const [open, setOpen] = useState(true)

  return (
    <div className="flex flex-col gap-0.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-7 items-center gap-1 rounded-md px-2 text-sm text-ink-subtle outline-none transition-colors duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/50"
      >
        {group.title}
        <ChevronDown
          className={cn("size-3 transition-transform duration-150", !open && "-rotate-90")}
          strokeWidth={2}
        />
      </button>
      {open && group.items.map((item) => <NavRow key={item.to} item={item} slug={slug} collapsed={false} />)}
    </div>
  )
}

// projects in this workspace
function ProjectsSection({ workspace }: { workspace: WorkspaceMembership }) {
  const [open, setOpen] = useState(true)
  const { data: projects } = useProjects(workspace.workspaceId, false)

  return (
    <div className="flex flex-col gap-0.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-7 items-center gap-1 rounded-md px-2 text-sm text-ink-subtle outline-none transition-colors duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/50"
      >
        Projects
        <ChevronDown
          className={cn("size-3 transition-transform duration-150", !open && "-rotate-90")}
          strokeWidth={2}
        />
      </button>
      {open && (
        <>
          <NavRow
            item={{ to: "projects", label: "All projects", icon: LayoutList }}
            slug={workspace.slug}
            collapsed={false}
            end
          />
          {(projects ?? []).slice(0, 8).map((project) => (
            <NavRow
              key={project.projectId}
              item={{ to: `projects/${project.projectId}`, label: project.name, icon: Folder }}
              slug={workspace.slug}
              collapsed={false}
            />
          ))}
        </>
      )}
    </div>
  )
}

export function Sidebar({ workspace, collapsed, onToggle }: SidebarProps) {
  const createTicket = useCreateTicket()
  const canCreate = hasPermission(workspace, P.taskCreate)

  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col bg-canvas transition-[width] duration-150 ease-out motion-reduce:transition-none",
        collapsed ? "w-[4.5rem]" : "w-60"
      )}
    >
      <div
        className={cn(
          "flex shrink-0 items-center",
          collapsed ? "flex-col gap-1 pt-2" : "h-12 justify-between gap-1 px-3"
        )}
      >
        <WorkspaceSwitcher workspace={workspace} collapsed={collapsed} />
        <NotificationBell />
        {collapsed && <CommandMenu workspace={workspace} collapsed />}
        {collapsed && canCreate && (
          <Button variant="outline" size="icon" aria-label="Create ticket" title="Create ticket (C)" onClick={() => createTicket()}>
            <Plus className="size-4" strokeWidth={1.5} />
          </Button>
        )}
      </div>
      {!collapsed && (
        <div className="flex flex-col gap-2 px-3 pb-1">
          <CommandMenu workspace={workspace} collapsed={false} />
          {canCreate && (
            <Button
              variant="outline"
              className="justify-start gap-2.5 px-2"
              aria-keyshortcuts="C"
              onClick={() => createTicket()}
            >
              <Plus className="size-4 text-ink-muted" strokeWidth={1.5} />
              Create ticket
              <kbd aria-hidden="true" className="ml-auto font-sans text-xs font-normal text-ink-subtle">C</kbd>
            </Button>
          )}
        </div>
      )}

      <nav
        aria-label="Main"
        className={cn("flex flex-1 flex-col overflow-y-auto", collapsed ? "gap-1 px-2 pt-2" : "gap-4 px-3 pt-2")}
      >
        {NAV_GROUPS.map((group, i) => (
          <Fragment key={group.title ?? i}>
            {collapsed ? (
              // rail: all items, icon over label
              group.items.map((item) => (
                <NavRow key={item.to} item={item} slug={workspace.slug} collapsed />
              ))
            ) : group.title ? (
              <NavSection group={group} slug={workspace.slug} />
            ) : (
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => (
                  <NavRow key={item.to} item={item} slug={workspace.slug} collapsed={false} />
                ))}
              </div>
            )}

            {/* projects sit right after the first group */}
            {i === 0 &&
              (collapsed ? (
                <NavRow
                  item={{ to: "projects", label: "Projects", icon: FolderKanban }}
                  slug={workspace.slug}
                  collapsed
                />
              ) : (
                <ProjectsSection workspace={workspace} />
              ))}
          </Fragment>
        ))}
      </nav>

      <div
        className={cn(
          "flex shrink-0 items-center p-3",
          collapsed ? "flex-col gap-2" : "gap-1"
        )}
      >
        <UserMenu collapsed={collapsed} />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={onToggle}
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4 text-ink-muted" strokeWidth={1.5} />
          ) : (
            <PanelLeftClose className="size-4 text-ink-muted" strokeWidth={1.5} />
          )}
        </Button>
      </div>
    </aside>
  )
}