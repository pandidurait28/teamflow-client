import { useState } from "react"
import { NavLink } from "react-router"
import { LayoutDashboard, Users, Settings, PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import { WorkspaceSwitcher } from "@/components/layout/workspace-switcher"
import type { WorkspaceMembership } from "@/features/workspace/types"

const COLLAPSE_KEY = "teamflow-sidebar-collapsed"

// add new pages here
const NAV_ITEMS = [
    { to: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "members", label: "Members", icon: Users },
    { to: "settings", label: "Settings", icon: Settings },
]

function readCollapsed() {
    try {
        return localStorage.getItem(COLLAPSE_KEY) === "1"
    } catch {
        return false
    }
}

export function Sidebar({ workspace }: { workspace: WorkspaceMembership }) {
    const [collapsed, setCollapsed] = useState(readCollapsed)

    const toggle = () => {
        setCollapsed((prev) => {
            try {
                localStorage.setItem(COLLAPSE_KEY, prev ? "0" : "1")
            } catch {
                // storage blocked, ignore
            }
            return !prev
        })
    }

    return (
        <aside
            className={cn(
                "flex shrink-0 flex-col border-r border-hairline bg-canvas transition-[width] duration-150 ease-out motion-reduce:transition-none",
                collapsed ? "w-14" : "w-60"
            )}
        >
            <div className="flex h-12 shrink-0 items-center border-b border-hairline px-3">
                <WorkspaceSwitcher workspace={workspace} collapsed={collapsed} />
            </div>

            <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5 p-3">
                {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={`/w/${workspace.slug}/${to}`}
                        aria-label={collapsed ? label : undefined}
                        title={collapsed ? label : undefined}
                        className={({ isActive }) =>
                            cn(
                                "relative flex h-8 items-center gap-2 rounded-md px-2 text-sm text-ink-muted transition-colors duration-150",
                                "outline-none hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/50",
                                collapsed && "justify-center px-0",
                                isActive && "bg-surface-2 font-medium text-ink"
                            )
                        }
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute top-1.5 left-0 h-5 w-0.5 rounded-full bg-primary" />
                                )}
                                <Icon
                                    className={cn("size-4", isActive ? "text-ink" : "text-ink-subtle")}
                                    strokeWidth={1.5}
                                />
                                {!collapsed && <span className="truncate">{label}</span>}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="shrink-0 border-t border-hairline p-3">
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    className={cn(
                        "flex h-8 items-center gap-2 rounded-md px-2 text-sm text-ink-muted transition-colors duration-150",
                        "outline-none hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/50",
                        collapsed ? "w-8 justify-center px-0" : "w-full"
                    )}
                >
                    {collapsed ? (
                        <PanelLeftOpen className="size-4" strokeWidth={1.5} />
                    ) : (
                        <>
                            <PanelLeftClose className="size-4" strokeWidth={1.5} />
                            <span>Collapse</span>
                        </>
                    )}
                </button>
            </div>
        </aside>
    )
}