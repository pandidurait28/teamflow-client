import { NavLink, Outlet } from "react-router";
import { PageHeader } from "@/components/layout/page-header";
import { hasPermission, P } from "@/features/rbac/permissions";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import { cn } from "@/lib/utils";

export function SettingsLayout() {
  const workspace = useCurrentWorkspace();

  const tabs = [
    { to: "general", label: "General", visible: true },
    { to: "roles", label: "Roles", visible: hasPermission(workspace, P.roleRead) },
  ].filter((tab) => tab.visible);

  return (
    <>
      <PageHeader title="Settings" />

      <div className="flex h-10 items-center gap-1 border-b border-hairline px-6">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              cn(
                "flex h-7 items-center rounded-md px-2.5 text-sm outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
                isActive ? "bg-surface-2 font-medium text-ink" : "text-ink-muted hover:bg-surface-2 hover:text-ink"
              )
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </div>

      <Outlet context={{ workspace }} />
    </>
  );
}