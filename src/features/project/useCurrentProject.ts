import { useOutletContext } from "react-router";
import type { ProjectDetail } from "@/features/project/types";
import type { WorkspaceOutletContext } from "@/features/workspace/useCurrentWorkspace";

export interface ProjectOutletContext extends WorkspaceOutletContext {
  project: ProjectDetail;
}

// current project from the project layout
export function useCurrentProject(): ProjectDetail {
  return useOutletContext<ProjectOutletContext>().project;
}