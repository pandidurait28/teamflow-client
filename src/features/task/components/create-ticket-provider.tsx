import { useCallback, useEffect, useState } from "react";
import { useMatch } from "react-router";
import { CreateTicketDialog } from "./create-ticket-dialog";
import { hasPermission, P } from "@/features/rbac/permissions";
import { CreateTicketContext, type CreateTicketDefaults } from "@/features/task/create-ticket-context";
import type { WorkspaceMembership } from "@/features/workspace/types";

// typing, or something is already open on top of the page
function isBusy(target: EventTarget | null) {
  const typing =
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
  return typing || document.querySelector('[role="dialog"], [role="menu"]') !== null;
}

// holds the create ticket form, C opens it from any page
export function CreateTicketProvider({
  workspace,
  children,
}: {
  workspace: WorkspaceMembership;
  children: React.ReactNode;
}) {
  const [defaults, setDefaults] = useState<CreateTicketDefaults | null>(null);
  const canCreate = hasPermission(workspace, P.taskCreate);
  // inside a project, that project is preselected
  const projectId = useMatch("/w/:slug/projects/:projectId/*")?.params.projectId;

  const open = useCallback(
    (given?: CreateTicketDefaults) => setDefaults({ projectId, ...given }),
    [projectId]
  );

  useEffect(() => {
    if (!canCreate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "c" || e.ctrlKey || e.metaKey || e.altKey || e.repeat || isBusy(e.target)) return;
      e.preventDefault();
      open();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canCreate, open]);

  return (
    <CreateTicketContext value={open}>
      {children}
      <CreateTicketDialog workspace={workspace} defaults={defaults} onClose={() => setDefaults(null)} />
    </CreateTicketContext>
  );
}
