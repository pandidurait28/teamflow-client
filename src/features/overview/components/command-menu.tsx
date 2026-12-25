import { useEffect, useId, useState } from "react";
import { useNavigate } from "react-router";
import {
  CircleCheckBig,
  Folder,
  LayoutDashboard,
  LayoutList,
  Search,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useProjects } from "@/features/project/hooks";
import { useWorkspaceSearch } from "@/features/overview/hooks";
import { TicketTypeIcon } from "@/features/task/components/ticket-type";
import type { TaskType } from "@/features/task/types";
import type { WorkspaceMembership } from "@/features/workspace/types";

interface Command {
  key: string;
  group: "Tasks" | "Projects" | "Go to";
  label: string;
  // number and column of a ticket
  detail?: string;
  icon?: LucideIcon;
  // tickets show their type instead of an icon
  type?: TaskType;
  // path below /w/:slug
  to: string;
}

const PAGES: { label: string; to: string; icon: LucideIcon }[] = [
  { label: "Dashboard", to: "dashboard", icon: LayoutDashboard },
  { label: "My tasks", to: "my-tasks", icon: CircleCheckBig },
  { label: "All projects", to: "projects", icon: LayoutList },
  { label: "Members", to: "members", icon: Users },
  { label: "Settings", to: "settings", icon: Settings },
];

function CommandPanel({ workspace, onClose }: { workspace: WorkspaceMembership; onClose: () => void }) {
  const navigate = useNavigate();
  const listId = useId();
  const [text, setText] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const query = text.trim();
  const debounced = useDebouncedValue(query, 200);
  const { data: recent } = useProjects(workspace.workspaceId, false);
  const { data: found, isError } = useWorkspaceSearch(workspace.workspaceId, debounced);

  const projects = query ? (found?.projects ?? []) : (recent ?? []).slice(0, 5);
  const commands: Command[] = [
    ...(query ? (found?.tasks ?? []) : []).map((t) => ({
      key: t.taskId,
      group: "Tasks" as const,
      label: t.title,
      detail: `${t.key}, ${t.column.name}`,
      type: t.type,
      to: `projects/${t.project.projectId}/board?task=${t.taskId}`,
    })),
    ...projects.map((p) => ({
      key: p.projectId,
      group: "Projects" as const,
      label: p.name,
      icon: Folder,
      to: `projects/${p.projectId}/board`,
    })),
    ...PAGES.filter((p) => p.label.toLowerCase().includes(query.toLowerCase())).map((p) => ({
      ...p,
      key: p.to,
      group: "Go to" as const,
    })),
  ];

  // results can shrink under the selection
  const active = Math.min(activeIndex, commands.length - 1);
  const searching = query !== "" && (debounced !== query || !found) && !isError;

  const run = (command: Command | undefined) => {
    if (!command) return;
    onClose();
    navigate(`/w/${workspace.slug}/${command.to}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (commands.length === 0) return;
      const next = (active + (e.key === "ArrowDown" ? 1 : -1) + commands.length) % commands.length;
      setActiveIndex(next);
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(commands[active]);
    }
  };

  return (
    <>
      <div className="flex h-12 items-center gap-3 border-b border-hairline pr-12 pl-4">
        <Search aria-hidden="true" className="size-4 shrink-0 text-ink-subtle" strokeWidth={1.5} />
        <input
          autoFocus
          role="combobox"
          aria-label="Search"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={commands.length > 0 ? `${listId}-${active}` : undefined}
          placeholder="Search by title or number, like CP-12"
          maxLength={100}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-subtle"
        />
      </div>

      <div id={listId} role="listbox" aria-label="Results" className="relative max-h-96 overflow-y-auto p-2">
        {commands.map((command, i) => {
          const Icon = command.icon;
          return (
            <div key={command.key} role="presentation">
              {command.group !== commands[i - 1]?.group && (
                <p role="presentation" className={cn("px-2 pb-1 text-xs font-medium text-ink-muted", i === 0 ? "pt-1" : "pt-3")}>
                  {command.group}
                </p>
              )}
              <div
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onClick={() => run(command)}
                onMouseMove={() => i !== active && setActiveIndex(i)}
                className={cn(
                  "flex h-9 cursor-default items-center gap-3 rounded-md px-2 text-sm text-ink",
                  i === active && "bg-surface-2"
                )}
              >
                {Icon ? (
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-ink-muted" strokeWidth={1.5} />
                ) : (
                  command.type && <TicketTypeIcon type={command.type} className="size-4" />
                )}
                <span className="min-w-0 truncate">{command.label}</span>
                {command.detail && (
                  <span className="ml-auto max-w-[45%] shrink-0 truncate text-xs text-ink-subtle">{command.detail}</span>
                )}
              </div>
            </div>
          );
        })}

        <div role="status">
          {isError && query ? (
            <p className="px-2 py-3 text-sm text-ink-muted">Search isn't available right now. Try again in a moment.</p>
          ) : searching ? (
            <p className="px-2 py-3 text-sm text-ink-muted">Searching</p>
          ) : (
            commands.length === 0 && <p className="px-2 py-3 text-sm text-ink-muted">Nothing matches "{query}".</p>
          )}
        </div>
      </div>
    </>
  );
}

// search button in the sidebar, Ctrl+K opens it from anywhere
export function CommandMenu({ workspace, collapsed }: { workspace: WorkspaceMembership; collapsed: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label="Search"
        aria-keyshortcuts="Control+K"
        title={collapsed ? "Search (Ctrl+K)" : undefined}
        onClick={() => setOpen(true)}
        className={cn(
          "flex h-8 items-center rounded-md text-sm text-ink-muted outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
          collapsed
            ? "w-8 justify-center hover:bg-surface-3/50"
            : "w-full gap-2.5 border border-hairline bg-surface-1 px-2 hover:border-hairline-strong hover:text-ink"
        )}
      >
        <Search aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
        {!collapsed && (
          <>
            Search
            <kbd className="ml-auto font-sans text-xs text-ink-subtle">Ctrl K</kbd>
          </>
        )}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-[15vh] max-w-xl translate-y-0 overflow-hidden p-0 [&>button]:top-3">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">Find a task or project, or jump to a page.</DialogDescription>
          <CommandPanel workspace={workspace} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
