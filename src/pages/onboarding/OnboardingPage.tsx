import { useState } from "react";
import { useNavigate } from "react-router";
import { cn } from "@/lib/utils";
import { CreateWorkspaceStep } from "@/pages/onboarding/CreateWorkspaceStep";
import { InviteTeammatesStep } from "@/pages/onboarding/InviteTeammatesStep";
import type { WorkspaceMembership } from "@/features/workspace/types";

function Stepper({ step }: { step: 1 | 2 }) {
  return (
    <div
      role="progressbar"
      aria-label="Onboarding progress"
      aria-valuemin={1}
      aria-valuemax={2}
      aria-valuenow={step}
      className="mb-6"
    >
      <p className="text-center text-xs tabular-nums text-ink-subtle">Step {step} of 2</p>
      <div className="mt-2 flex gap-1">
        {[1, 2].map((n) => (
          <span
            key={n}
            className={cn("h-0.5 flex-1 rounded-full", n <= step ? "bg-primary" : "bg-surface-3")}
          />
        ))}
      </div>
    </div>
  );
}

export function OnboardingPage() {
  const navigate = useNavigate();
  // set after step 1, so step 1 can't be repeated
  const [workspace, setWorkspace] = useState<WorkspaceMembership | null>(null);

  // open the new workspace
  const finish = () => navigate(workspace ? `/w/${workspace.slug}/dashboard` : "/dashboard", { replace: true });

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md">
        <img src="/teamflow-icon-logo.png" alt="TeamFlow" className="mx-auto mb-8 h-6" />

        <Stepper step={workspace ? 2 : 1} />

        <h1 className="text-center text-xl font-medium text-ink">
          {workspace ? "Invite your team" : "Create your workspace"}
        </h1>
        <p className="mt-1 text-center text-sm text-ink-muted">
          {workspace
            ? "Add teammates now or do it later in Settings"
            : "Your team's deals and contacts will live here"}
        </p>

        {workspace ? (
          <InviteTeammatesStep workspace={workspace} onDone={finish} />
        ) : (
          <CreateWorkspaceStep onCreated={setWorkspace} />
        )}
      </div>
    </main>
  );
}