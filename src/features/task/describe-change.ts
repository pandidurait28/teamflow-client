import { formatDueDate } from "@/lib/format";
import { PRIORITY_LABEL, TYPE_LABEL } from "@/features/task/utils";
import type { TaskPriority, TaskType } from "@/features/task/types";

interface Change {
  fieldName: string;
  oldValue: string | null;
  newValue: string | null;
}

const priority = (value: string | null) => PRIORITY_LABEL[value as TaskPriority] ?? value ?? "none";

const type = (value: string | null) => TYPE_LABEL[value as TaskType] ?? value ?? "none";

// a change as words around the task: "Asha" + verb + task + detail
export function describeChange({ fieldName, oldValue, newValue }: Change): { verb: string; detail: string } {
  switch (fieldName) {
    case "created":
      return { verb: "created", detail: "" };
    case "comment":
      return { verb: "commented on", detail: "" };
    case "column":
      return { verb: "moved", detail: `from ${oldValue} to ${newValue}` };
    case "title":
      return { verb: "renamed", detail: `from "${oldValue}"` };
    case "description":
      return { verb: newValue ? "updated the description of" : "removed the description of", detail: "" };
    case "priority":
      return { verb: "changed the priority of", detail: `from ${priority(oldValue)} to ${priority(newValue)}` };
    case "type":
      return { verb: "changed the type of", detail: `from ${type(oldValue)} to ${type(newValue)}` };
    case "epic":
      return newValue
        ? { verb: "added", detail: `to the epic ${newValue}` }
        : { verb: "removed", detail: `from the epic ${oldValue}` };
    case "sprint":
      return newValue
        ? { verb: "planned", detail: `in ${newValue}` }
        : { verb: "moved", detail: `from ${oldValue} to the backlog` };
    case "storyPoints":
      return newValue
        ? { verb: "estimated", detail: `at ${newValue} ${newValue === "1" ? "point" : "points"}` }
        : { verb: "removed the estimate of", detail: "" };
    case "dueDate":
      return newValue
        ? { verb: "set the due date of", detail: `to ${formatDueDate(newValue)}` }
        : { verb: "removed the due date of", detail: "" };
    case "assignee":
      return newValue
        ? { verb: "assigned", detail: `to ${newValue}` }
        : { verb: "unassigned", detail: oldValue ? `from ${oldValue}` : "" };
    case "labels":
      return newValue
        ? { verb: "changed the labels of", detail: `to ${newValue}` }
        : { verb: "removed the labels of", detail: "" };
    default:
      return { verb: "updated", detail: "" };
  }
}
