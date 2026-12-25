import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { StatePanel } from "@/components/layout/state-panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ActivityFeed } from "@/features/overview/components/activity-feed";
import { DashboardStats } from "@/features/overview/components/dashboard-stats";
import { MyWork } from "@/features/overview/components/my-work";
import { ProjectCard } from "@/features/overview/components/project-card";
import { useSummary } from "@/features/overview/hooks";
import { hasPermission, P } from "@/features/rbac/permissions";
import { useCreateTicket } from "@/features/task/create-ticket-context";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import { useAppSelector } from "@/app/hooks";
import type { ApiClientError } from "@/api/axiosInstance";

const today = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" });

function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  return hour < 18 ? "Good afternoon" : "Good evening";
}

interface PanelProps {
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

// box with a heading row
function Panel({ title, action, className, children }: PanelProps) {
  return (
    <section className={cn("rounded-lg border border-hairline", className)}>
      <div className="flex h-12 items-center justify-between border-b border-hairline px-4">
        <h2 className="text-sm font-medium text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function EmptyNote({ title, description }: { title: string; description: string }) {
  return (
    <div className="px-4 py-10 text-center">
      <p className="text-sm font-medium text-ink">{title}</p>
      <p className="mx-auto mt-1 max-w-xs text-xs text-balance text-ink-muted">{description}</p>
    </div>
  );
}

function MoreLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Button size="sm" variant="ghost" className="-mr-2.5 text-ink-muted" asChild>
      <Link to={to}>{children}</Link>
    </Button>
  );
}

// same boxes as the loaded page, so nothing jumps
function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <Skeleton className="h-11 w-64" />
      <Skeleton className="h-32 w-full rounded-lg" />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-6">
          <Skeleton className="h-72 w-full rounded-lg" />
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-40 w-full rounded-lg" />
            <Skeleton className="h-40 w-full rounded-lg" />
          </div>
        </div>
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function DashboardPage() {
  const workspace = useCurrentWorkspace();
  const base = `/w/${workspace.slug}`;
  const user = useAppSelector((state) => state.auth.user);
  const createTicket = useCreateTicket();
  const { data: summary, isPending, error, refetch } = useSummary(workspace.workspaceId);

  if (error) {
    const forbidden = (error as ApiClientError).status === 403;
    return (
      <>
        <PageHeader title="Dashboard" />
        <StatePanel
          title={forbidden ? "Nothing to show for your role" : "Couldn't load the dashboard"}
          description={
            forbidden
              ? "Your role can't see projects and tasks. Ask a workspace admin for access."
              : "Check your connection and try again."
          }
          action={
            !forbidden && (
              <Button className="mt-4" variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            )
          }
        />
      </>
    );
  }

  if (isPending) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <DashboardSkeleton />
      </>
    );
  }

  if (summary.projects.length === 0) {
    const canCreate = hasPermission(workspace, P.projectCreate);
    return (
      <>
        <PageHeader title="Dashboard" />
        <StatePanel
          title={`${workspace.name} is ready`}
          description={
            canCreate
              ? "Create a project to get a board. Your tasks and progress show up here."
              : "Your tasks and progress show up here once someone adds you to a project."
          }
          action={
            canCreate && (
              <Button className="mt-4" variant="outline" asChild>
                <Link to={`${base}/projects`}>Open projects</Link>
              </Button>
            )
          }
        />
      </>
    );
  }

  const now = new Date();

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="flex flex-col gap-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xl font-medium tracking-tight text-ink">
              {greeting(now.getHours())}
              {user && `, ${user.firstName}`}
            </p>
            <p className="mt-1 text-sm text-ink-muted">{today.format(now)}</p>
          </div>
          {hasPermission(workspace, P.taskCreate) && <Button onClick={() => createTicket()}>Create ticket</Button>}
        </div>

        <DashboardStats summary={summary} base={base} />

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-6">
            <Panel title="My work" action={<MoreLink to={`${base}/my-tasks`}>View all my tasks</MoreLink>}>
              {summary.upNext.length > 0 ? (
                <MyWork tasks={summary.upNext} base={base} />
              ) : (
                <EmptyNote
                  title="You're all caught up"
                  description="Tasks assigned to you show up here, the most urgent first."
                />
              )}
            </Panel>

            <section>
              <div className="flex h-8 items-center justify-between">
                <h2 className="text-sm font-medium text-ink">Projects</h2>
                <MoreLink to={`${base}/projects`}>View all projects</MoreLink>
              </div>
              <ul className="mt-2 grid gap-4 md:grid-cols-2">
                {summary.projects.map((project) => (
                  <li key={project.projectId} className="min-w-0">
                    <ProjectCard project={project} base={base} />
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <Panel title="Recent activity">
            {summary.activity.length > 0 ? (
              <ActivityFeed entries={summary.activity} base={base} currentUserId={user?.userId} />
            ) : (
              <EmptyNote
                title="Nothing has happened yet"
                description="Changes and comments in your projects show up here."
              />
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
