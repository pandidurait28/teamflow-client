import { Search } from "lucide-react";
import { SelectField } from "@/components/fields/selectfield";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProjectMember } from "@/features/project/types";
import type { Sprint } from "@/features/sprint/types";
import type { TaskCard, TaskFilters } from "@/features/task/types";
import { fullName, hasActiveFilters, NO_FILTERS, PRIORITY_OPTIONS, TYPE_OPTIONS } from "@/features/task/utils";

interface TaskFilterBarProps {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
  members: ProjectMember[];
  epics: TaskCard[];
  // only given where tickets of several sprints are mixed
  sprints?: Sprint[];
  // buttons on the right
  actions?: React.ReactNode;
  // short hint shown while a filter is on
  activeHint?: string;
}

// search, assignee and priority, shared by board and list
export function TaskFilterBar({ filters, onChange, members, epics, sprints = [], actions, activeHint }: TaskFilterBarProps) {
  return (
    <div className="flex min-h-12 flex-wrap items-center gap-2 border-b border-hairline px-6 py-2">
      <div className="relative w-56">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-subtle"
          strokeWidth={1.5}
        />
        <Input
          type="search"
          size="sm"
          aria-label="Filter by title or number"
          placeholder="Filter by title or number"
          className="pl-8"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
        />
      </div>
      <div className="w-40">
        <SelectField
          aria-label="Filter by assignee"
          className="h-8"
          value={filters.assignee}
          onChange={(e) => onChange({ ...filters, assignee: e.target.value })}
        >
          <option value="">Any assignee</option>
          <option value="unassigned">Unassigned</option>
          {members.map((m) => (
            <option key={m.userId} value={m.userId}>
              {fullName(m)}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="w-36">
        <SelectField
          aria-label="Filter by priority"
          className="h-8"
          value={filters.priority}
          onChange={(e) => onChange({ ...filters, priority: e.target.value as TaskFilters["priority"] })}
        >
          <option value="">Any priority</option>
          {PRIORITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="w-32">
        <SelectField
          aria-label="Filter by type"
          className="h-8"
          value={filters.type}
          onChange={(e) => onChange({ ...filters, type: e.target.value as TaskFilters["type"] })}
        >
          <option value="">Any type</option>
          {TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>
      {epics.length > 0 && (
        <div className="w-40">
          <SelectField
            aria-label="Filter by epic"
            className="h-8"
            value={filters.epic}
            onChange={(e) => onChange({ ...filters, epic: e.target.value })}
          >
            <option value="">Any epic</option>
            <option value="none">Without an epic</option>
            {epics.map((epic) => (
              <option key={epic.taskId} value={epic.taskId}>
                {epic.title}
              </option>
            ))}
          </SelectField>
        </div>
      )}
      {sprints.length > 0 && (
        <div className="w-36">
          <SelectField
            aria-label="Filter by sprint"
            className="h-8"
            value={filters.sprint}
            onChange={(e) => onChange({ ...filters, sprint: e.target.value })}
          >
            <option value="">Any sprint</option>
            <option value="none">Without a sprint</option>
            {sprints.map((sprint) => (
              <option key={sprint.sprintId} value={sprint.sprintId}>
                {sprint.name}
              </option>
            ))}
          </SelectField>
        </div>
      )}
      {hasActiveFilters(filters) && (
        <>
          <Button variant="ghost" onClick={() => onChange(NO_FILTERS)}>
            Clear filters
          </Button>
          {activeHint && <span className="text-xs text-ink-subtle">{activeHint}</span>}
        </>
      )}
      {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
    </div>
  );
}
