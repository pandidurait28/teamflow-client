import { useCurrentProject } from "@/features/project/useCurrentProject";

// columns only for now, tasks come with the task module
export function ProjectBoardPage() {
  const project = useCurrentProject();
  const columns = project.board?.columns ?? [];

  if (!project.board) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <h3 className="text-sm font-medium text-ink">This project has no board</h3>
        <p className="mt-1 max-w-xs text-xs text-ink-muted">Create a new project to get a default board.</p>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 overflow-x-auto p-6">
      {columns.map((column) => (
        <section
          key={column.columnId}
          aria-label={column.name}
          className="flex w-72 shrink-0 flex-col gap-3 rounded-md bg-canvas p-2"
        >
          <header className="flex items-center gap-2 px-1 pt-1">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-surface-4"
              style={column.color ? { backgroundColor: column.color } : undefined}
            />
            <h2 className="truncate text-sm font-medium text-ink">{column.name}</h2>
          </header>
          <div className="flex h-20 items-center justify-center rounded-md border border-dashed border-hairline-strong">
            <span className="text-xs text-ink-subtle">No tasks</span>
          </div>
        </section>
      ))}
    </div>
  );
}