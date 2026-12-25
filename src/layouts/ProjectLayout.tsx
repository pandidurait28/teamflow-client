import { Link, NavLink, Outlet, useParams } from "react-router";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { ProjectStatusBadge } from "@/features/project/components/status-badge";
import { useProject } from "@/features/project/hooks";
import type { ProjectOutletContext } from "@/features/project/useCurrentProject";
import { hasPermission, P } from "@/features/rbac/permissions";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import type { ApiClientError } from "@/api/axiosInstance";

// shell for /w/:slug/projects/:projectId/*, loads the project and shows tabs
export function ProjectLayout() {
  const { projectId = "" } = useParams();
  const workspace = useCurrentWorkspace();
  const { data: project, isPending, error, refetch } = useProject(workspace.workspaceId, projectId);

  const base = `/w/${workspace.slug}/projects/${projectId}`;

  if (isPending) {
    return (
      <>
        <div className="flex h-14 items-center border-b border-hairline px-6">
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="flex h-10 items-center gap-5 border-b border-hairline px-6">
          <Skeleton className="h-3 w-10" />
          <Skeleton className="h-3 w-14" />
        </div>
      </>
    );
  }

  if (error) {
    const notFound = (error as ApiClientError).status === 404;
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <h3 className="text-sm font-medium text-ink">
          {notFound ? "Project not found" : "Couldn't load this project"}
        </h3>
        <p className="mt-1 max-w-xs text-xs text-ink-muted">
          {notFound
            ? "It may have been deleted, or you may not have access to it."
            : "Check your connection and try again."}
        </p>
        {notFound ? (
          <Button className="mt-4" variant="outline" asChild>
            <Link to={`/w/${workspace.slug}/projects`}>Back to projects</Link>
          </Button>
        ) : (
          <Button className="mt-4" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        )}
      </div>
    );
  }

  const tabs = [
    { to: `${base}/board`, label: "Board" },
    { to: `${base}/backlog`, label: "Backlog" },
    { to: `${base}/list`, label: "List" },
    { to: `${base}/members`, label: "Members" },
    ...(hasPermission(workspace, P.projectUpdate) ? [{ to: `${base}/settings`, label: "Settings" }] : []),
  ];

  const context: ProjectOutletContext = { workspace, project };

  return (
    <>
      <PageHeader
        title={project.name}
        meta={<ProjectStatusBadge status={project.status} archived={project.isArchived} />}
      />

      <nav aria-label="Project" className="flex h-10 items-stretch gap-5 border-b border-hairline px-6">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              cn(
                "relative flex items-center text-sm outline-none transition-colors duration-150 focus-visible:text-ink",
                isActive ? "font-medium text-ink" : "text-ink-muted hover:text-ink"
              )
            }
          >
            {({ isActive }) => (
              <>
                {tab.label}
                {isActive && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-primary" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <Outlet context={context} />
    </>
  );
}