import { Link, Navigate, useNavigate } from "react-router";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/features/auth/authApi";
import { setCredentials } from "@/features/auth/authSlice";
import { useAcceptInviteById, useMyInvites } from "@/features/workspace/hooks";
import type { MyInvite } from "@/features/workspace/types";
import type { ApiClientError } from "@/api/axiosInstance";

export function MyInvitationsPage() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const accessToken = useAppSelector((state) => state.auth.accessToken);

    const invites = useMyInvites();
    const acceptMutation = useAcceptInviteById();

    const join = (invite: MyInvite) => {
        acceptMutation.mutate(invite.inviteId, {
            onSuccess: async (result) => {
                try {
                    const fresh = await getCurrentUser();
                    if (accessToken) dispatch(setCredentials({ user: fresh, accessToken }));
                } catch {
                    toast.error("You joined, but the workspace didn't load", {
                        description: "Reload the page to open it.",
                    });
                    return;
                }
                toast.success(`You joined ${result.workspace.name}`);
                navigate(`/w/${result.workspace.slug}/dashboard`, { replace: true });
            },
            onError: (err: ApiClientError) => {
                toast.error("Couldn't join the workspace", {
                    description: err.message || "Check your connection and try again.",
                });
            },
        });
    };

    if (invites.isPending) {
        return (
            <AuthLayout title="Checking for invitations">
                <div className="mt-6 flex flex-col gap-4">
                    <Skeleton className="h-3 w-48" />
                    <Skeleton className="h-9 w-full" />
                </div>
            </AuthLayout>
        );
    }

    if (invites.isError) {
        return (
            <AuthLayout
                title="Couldn't check for invitations"
                subtitle="Check your connection and try again."
            >
                <Button size="lg" className="mt-6 w-full" onClick={() => invites.refetch()}>
                    Try again
                </Button>
                <Button asChild variant="outline" size="lg" className="mt-2 w-full">
                    <Link to="/onboarding">Create a workspace instead</Link>
                </Button>
            </AuthLayout>
        );
    }

    if (invites.data.length === 0) {
        return <Navigate to="/onboarding" replace />;
    }

    return (
        <AuthLayout title="You've been invited" subtitle="Join your team, or start a new workspace.">
            <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
                {invites.data.map((invite) => (
                    <li key={invite.inviteId} className="flex items-center gap-3 py-3">
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-ink">{invite.workspace.name}</p>
                            <p className="truncate text-xs text-ink-muted">
                                {invite.role.name} · invited by {invite.invitedByName}
                            </p>
                        </div>
                        <Button
                            loading={acceptMutation.isPending && acceptMutation.variables === invite.inviteId}
                            disabled={acceptMutation.isPending}
                            onClick={() => join(invite)}
                        >
                            Join
                        </Button>
                    </li>
                ))}
            </ul>

            <Button asChild variant="outline" size="lg" className="mt-6 w-full">
                <Link to="/onboarding">Create my own workspace</Link>
            </Button>
        </AuthLayout>
    );
}