import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { CreateProjectDialog } from "@/pages/projects/Createprojectdialog";
import { ProjectStatusBadge } from "@/features/project/components/status-badge";
import { useProjects } from "@/features/project/hooks";
import { hasPermission, P } from "@/features/rbac/permissions";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import { formatRelative } from "@/lib/format";

const VIEWS = [
  { archived: false, label: "Active" },
  { archived: true, label: "Archived" },
];

export function ProjectsPage() {
  const workspace = useCurrentWorkspace();
  const navigate = useNavigate();
  const [showArchived, setShowArchived] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const canManage = hasPermission(workspace, P.projectCreate);
  const { data: projects, isPending, isError, refetch } = useProjects(workspace.workspaceId, showArchived);

  const newProjectButton = canManage && (
    <Button onClick={() => setCreateOpen(true)}>
      <Plus className="size-4" strokeWidth={1.5} />
      New project
    </Button>
  );

  return (
    <>
      <PageHeader title="Projects" count={projects?.length} actions={newProjectButton} />

      {/* view switch */}
      <div className="flex h-10 items-center gap-1 border-b border-hairline px-6">
        {VIEWS.map((view) => (
          <button
            key={view.label}
            type="button"
            aria-pressed={showArchived === view.archived}
            onClick={() => setShowArchived(view.archived)}
            className={cn(
              "h-7 rounded-md px-2.5 text-sm outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
              showArchived === view.archived
                ? "bg-surface-2 font-medium text-ink"
                : "text-ink-muted hover:bg-surface-2 hover:text-ink"
            )}
          >
            {view.label}
          </button>
        ))}
      </div>

      {isError ? (
        <div className="flex flex-col items-center py-16 text-center">
          <h3 className="text-sm font-medium text-ink">Couldn't load projects</h3>
          <p className="mt-1 max-w-xs text-xs text-ink-muted">Check your connection and try again.</p>
          <Button className="mt-4" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : !isPending && projects.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          {showArchived ? (
            <>
              <h3 className="text-sm font-medium text-ink">No archived projects</h3>
              <p className="mt-1 max-w-xs text-xs text-ink-muted">Projects you archive show up here.</p>
            </>
          ) : canManage ? (
            <>
              <h3 className="text-sm font-medium text-ink">No projects yet</h3>
              <p className="mt-1 max-w-xs text-xs text-ink-muted">
                A project holds a board and its tasks. Create one to get started.
              </p>
              <Button className="mt-4" variant="outline" onClick={() => setCreateOpen(true)}>
                New project
              </Button>
            </>
          ) : (
            <>
              <h3 className="text-sm font-medium text-ink">You're not in any projects yet</h3>
              <p className="mt-1 max-w-xs text-xs text-ink-muted">
                Ask a workspace manager to add you to a project.
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="relative overflow-x-auto px-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="h-8 border-b border-hairline text-left text-xs font-medium text-ink-muted">
                <th className="px-3 font-medium">Name</th>
                <th className="w-24 px-3 font-medium">Key</th>
                <th className="w-32 px-3 font-medium">Status</th>
                <th className="w-24 px-3 text-right font-medium">Members</th>
                <th className="w-24 px-3 text-right font-medium">Tasks</th>
                <th className="w-32 px-3 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {isPending
                ? Array.from({ length: 5 }, (_, i) => (
                  <tr key={i} className="h-9 border-b border-hairline">
                    <td className="px-3"><Skeleton className="h-3 w-48" /></td>
                    <td className="px-3"><Skeleton className="h-3 w-8" /></td>
                    <td className="px-3"><Skeleton className="h-3 w-16" /></td>
                    <td className="px-3"><Skeleton className="ml-auto h-3 w-6" /></td>
                    <td className="px-3"><Skeleton className="ml-auto h-3 w-6" /></td>
                    <td className="px-3"><Skeleton className="h-3 w-20" /></td>
                  </tr>
                ))
                : projects.map((project) => (
                  <tr
                    key={project.projectId}
                    onClick={() => navigate(`/w/${workspace.slug}/projects/${project.projectId}/board`)}
                    className="h-9 cursor-pointer border-b border-hairline transition-colors duration-150 hover:bg-surface-2"
                  >
                    <td className="max-w-0 px-3">
                      <div className="flex items-baseline gap-2">
                        <Link
                          to={`/w/${workspace.slug}/projects/${project.projectId}/board`}
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0 font-medium text-ink outline-none focus-visible:underline"
                        >
                          {project.name}
                        </Link>
                        {project.description && (
                          <span className="truncate text-xs text-ink-subtle">{project.description}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 text-ink-muted">{project.key}</td>
                    <td className="px-3">
                      <ProjectStatusBadge status={project.status} archived={project.isArchived} />
                    </td>
                    <td className="px-3 text-right tabular-nums text-ink-muted">{project.memberCount}</td>
                    <td className="px-3 text-right tabular-nums text-ink-muted">{project.taskCount}</td>
                    <td className="px-3 text-ink-muted">{formatRelative(project.updatedAt)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} workspace={workspace} />
    </>
  );
}