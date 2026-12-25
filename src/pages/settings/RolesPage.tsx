import { useState } from "react";
import { Plus } from "lucide-react";
import { StatePanel } from "@/components/layout/state-panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissionCatalog, useRoles } from "@/features/rbac/hooks";
import { hasPermission, P } from "@/features/rbac/permissions";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import { NewRoleDialog } from "@/pages/settings/NewRoleDialog";
import { RoleEditor } from "@/pages/settings/RoleEditor";
import { cn } from "@/lib/utils";

export function RolesPage() {
  const workspace = useCurrentWorkspace();
  const canRead = hasPermission(workspace, P.roleRead);
  const canCreate = hasPermission(workspace, P.roleCreate);

  const roles = useRoles(workspace.workspaceId, canRead);
  const catalog = usePermissionCatalog(workspace.workspaceId, canRead);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const list = roles.data ?? [];
  const selected = list.find((role) => role.roleId === selectedId) ?? list[0];

  const newRoleButton = canCreate && (
    <Button onClick={() => setNewOpen(true)}>
      <Plus className="size-4" strokeWidth={1.5} />
      New role
    </Button>
  );

  if (!canRead) {
    return (
      <StatePanel
        title="You don't have access to roles"
        description="Ask a workspace admin to update your role."
      />
    );
  }

  if (roles.isError || catalog.isError) {
    return (
      <StatePanel
        title="Couldn't load roles"
        description="Check your connection and try again."
        action={
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => {
              roles.refetch();
              catalog.refetch();
            }}
          >
            Try again
          </Button>
        }
      />
    );
  }

  return (
    <>
      <div className="flex h-10 items-center justify-between border-b border-hairline px-6">
        <span className="text-sm text-ink-muted">
          {roles.data && (
            <>
              <span className="tabular-nums">{roles.data.length}</span> {roles.data.length === 1 ? "role" : "roles"}
            </>
          )}
        </span>
        {newRoleButton}
      </div>

      <div className="flex flex-col md:flex-row">
        <nav
          aria-label="Roles"
          className="flex shrink-0 flex-col gap-0.5 border-b border-hairline p-3 md:w-64 md:border-r md:border-b-0"
        >
          {roles.isPending
            ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-9 w-full" />)
            : list.map((role) => {
                const active = role.roleId === selected?.roleId;
                return (
                  <button
                    key={role.roleId}
                    type="button"
                    aria-current={active ? "true" : undefined}
                    onClick={() => setSelectedId(role.roleId)}
                    className={cn(
                      "flex h-9 w-full items-center gap-2 rounded-md px-2.5 text-left text-sm outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
                      active
                        ? "bg-surface-2 font-medium text-ink"
                        : "text-ink-muted hover:bg-surface-2 hover:text-ink"
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">{role.name}</span>
                    {role.isDefault && (
                      <span className="rounded-xs bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                        Default
                      </span>
                    )}
                    <span className="text-xs tabular-nums text-ink-subtle">{role.memberCount}</span>
                  </button>
                );
              })}
        </nav>

        <section className="min-w-0 flex-1 p-6">
          {selected && catalog.data ? (
            <RoleEditor
              key={selected.roleId}
              role={selected}
              roles={list}
              catalog={catalog.data}
              onSelect={setSelectedId}
            />
          ) : (
            <div className="flex max-w-3xl flex-col gap-4">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          )}
        </section>
      </div>

      <NewRoleDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        workspace={workspace}
        roles={list}
        onCreated={(role) => setSelectedId(role.roleId)}
      />
    </>
  );
}