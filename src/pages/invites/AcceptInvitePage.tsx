import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { XCircle } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/features/auth/authApi";
import { clearCredentials, setCredentials } from "@/features/auth/authSlice";
import { useLogout } from "@/features/auth/hooks";
import { useAcceptInvite, useInvitePreview } from "@/features/workspace/hooks";
import { formatDate } from "@/lib/format";
import type { ApiClientError } from "@/api/axiosInstance";

function DetailRow({ label, value, numeric }: { label: string; value: string; numeric?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <dt className="text-ink-muted">{label}</dt>
      <dd className={numeric ? "min-w-0 truncate tabular-nums text-ink" : "min-w-0 truncate text-ink"}>{value}</dd>
    </div>
  );
}

export function AcceptInvitePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const status = useAppSelector((state) => state.auth.status);
  const user = useAppSelector((state) => state.auth.user);
  const accessToken = useAppSelector((state) => state.auth.accessToken);

  const preview = useInvitePreview(token);
  const acceptMutation = useAcceptInvite();
  const logoutMutation = useLogout();

  const isSignedIn = status === "authenticated" && !!user;

  const invalidIcon = <XCircle className="size-4 text-danger" strokeWidth={1.5} />;

  if (!token) {
    return (
      <AuthLayout
        icon={invalidIcon}
        title="This invitation link is incomplete"
        subtitle="Open the link from your invitation email again."
        footer={
          <Link to="/login" className="text-primary transition-colors duration-150 hover:text-primary-hover">
            Back to sign in
          </Link>
        }
      />
    );
  }

  if (preview.isPending) {
    return (
      <AuthLayout title="Checking your invitation">
        <div className="mt-6 flex flex-col gap-4">
          <Skeleton className="h-3 w-48" />
          <Skeleton className="h-9 w-full" />
        </div>
      </AuthLayout>
    );
  }

  if (preview.isError) {
    return (
      <AuthLayout
        icon={invalidIcon}
        title="This invitation isn't valid"
        subtitle="It may have expired or been revoked. Ask the person who invited you to send a new one."
        footer={
          <Link to="/login" className="text-primary transition-colors duration-150 hover:text-primary-hover">
            Back to sign in
          </Link>
        }
      />
    );
  }

  const invite = preview.data;
  const wrongAccount = isSignedIn && user.email.toLowerCase() !== invite.email.toLowerCase();

  const accept = () => {
    acceptMutation.mutate(token, {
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
        toast.error("Couldn't accept the invitation", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  const switchAccount = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        dispatch(clearCredentials());
        navigate("/login", {
          replace: true,
          state: { from: { pathname: location.pathname, search: location.search } },
        });
      },
    });
  };

  return (
    <AuthLayout
      title={`Join ${invite.workspaceName}`}
      subtitle={`${invite.invitedByName} invited you to this workspace.`}
    >
      <dl className="mt-6 divide-y divide-hairline border-y border-hairline text-sm">
        <DetailRow label="Invited email" value={invite.email} />
        <DetailRow label="Role" value={invite.role} />
        <DetailRow label="Expires" value={formatDate(invite.expiresAt)} numeric />
      </dl>

      {wrongAccount ? (
        <>
          <p className="mt-6 text-sm text-ink-muted">
            You're signed in as <span className="text-ink">{user.email}</span>. This invitation is for{" "}
            <span className="text-ink">{invite.email}</span>.
          </p>
          <Button
            variant="outline"
            size="lg"
            className="mt-4 w-full"
            loading={logoutMutation.isPending}
            onClick={switchAccount}
          >
            Sign in with a different account
          </Button>
        </>
      ) : isSignedIn ? (
        <Button size="lg" className="mt-6 w-full" loading={acceptMutation.isPending} onClick={accept}>
          Accept invitation
        </Button>
      ) : (
        <>
          <p className="mt-6 text-sm text-ink-muted">
            Sign in or create an account with <span className="text-ink">{invite.email}</span> to join.
          </p>
          <Button asChild size="lg" className="mt-4 w-full">
            <Link
              to="/login"
              state={{ from: { pathname: location.pathname, search: location.search }, email: invite.email }}
            >
              Sign in to accept
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="mt-2 w-full">
            <Link to="/register" state={{ email: invite.email }}>
              Create an account
            </Link>
          </Button>
        </>
      )}
    </AuthLayout>
  );
}