import { useOutletContext } from "react-router";
import type { WorkspaceMembership } from "@/features/workspace/types";

export interface WorkspaceOutletContext {
  workspace: WorkspaceMembership;
}

// current workspace from the /w/:slug layout
export function useCurrentWorkspace(): WorkspaceMembership {
  return useOutletContext<WorkspaceOutletContext>().workspace;
}